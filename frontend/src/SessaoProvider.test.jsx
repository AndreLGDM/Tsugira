import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('./services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('./services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from './SessaoProvider';
import Navbar from './components/Navbar/Navbar';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };

// a sessão é observada pelo Navbar, que é quem a consome no UC-04
function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <SessaoProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<p>Página inicial</p>} />
          <Route path="/entrar" element={<p>Tela de login</p>} />
        </Routes>
      </SessaoProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.sair.mockResolvedValue(undefined);
});

afterEach(() => vi.restoreAllMocks());

describe('SessaoProvider', () => {
  it('UC-05: ao abrir a aplicação, pergunta ao servidor quem está logado', async () => {
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalledOnce());
  });

  it('RF-05 / CA-6: 401 na recuperação da sessão deixa a pessoa como visitante, sem levar ao login', async () => {
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText('Página inicial')).toBeInTheDocument());
    expect(screen.queryByText('Tela de login')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-1: sessão válida recuperada mostra o menu do perfil', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
  });

  it('RF-04 / CA-5: sair() pede ao servidor que apague o cookie e esquece o usuário', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(authService.sair).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument());
  });

  it('RS-07: não grava nada no armazenamento do navegador', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar();

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));
    await waitFor(() => expect(authService.sair).toHaveBeenCalled());

    expect(setItem).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
