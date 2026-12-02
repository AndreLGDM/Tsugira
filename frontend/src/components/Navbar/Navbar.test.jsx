import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import Navbar from './Navbar';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const usuario = (perfil) => ({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil });

function renderizar(caminho = '/') {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <SessaoProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<p>Página inicial</p>} />
          <Route path="*" element={<p>Outra página</p>} />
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

describe('Navbar', () => {
  it('RF-04 / CA-1: CIDADAO vê "Minhas inscrições"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minhas inscrições' })).toHaveAttribute('href', '/minhas-inscricoes');
  });

  it('RF-04 / CA-1: ORGANIZACAO vê "Minhas oportunidades"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('ORGANIZACAO'));
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minhas oportunidades' })).toHaveAttribute('href', '/minhas-oportunidades');
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administração' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-1: ADMIN vê "Administração"', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    expect(await screen.findByRole('link', { name: 'Administração' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas oportunidades' })).not.toBeInTheDocument();
  });

  it('RF-06 / CA-6: CIDADAO não vê "Minhas oportunidades" nem "Administração"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar();

    await screen.findByRole('link', { name: 'Minhas inscrições' });
    expect(screen.queryByRole('link', { name: 'Minhas oportunidades' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administração' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: visitante não vê o menu do perfil nem "Sair"', async () => {
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: escolher "Sair" leva à página inicial sem o menu do perfil', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar('/minhas-inscricoes');

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(authService.sair).toHaveBeenCalledOnce();
    expect(await screen.findByText('Página inicial')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it('RF-28 / CA-1: visitante vê a marca "TSUGIRA", dentro do link para a página inicial, e o slogan no cabeçalho', async () => {
    renderizar();

    const cabecalho = screen.getByRole('banner');
    const link = within(cabecalho).getByRole('link', { name: 'Tsugira' });
    expect(link).toHaveAttribute('href', '/');
    expect(within(link).getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
  });

  it('RF-28 / CA-1: visitante vê no cabeçalho o link "Sobre o nome" para /sobre-o-nome', async () => {
    renderizar();

    expect(await within(screen.getByRole('banner')).findByRole('link', { name: 'Sobre o nome' })).toHaveAttribute('href', '/sobre-o-nome');
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RF-28 / CA-4: %s vê o slogan e o link "Sobre o nome" no cabeçalho', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar('/sobre-o-nome');

    await screen.findByRole('button', { name: 'Sair' });
    const cabecalho = screen.getByRole('banner');
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    expect(within(cabecalho).getByRole('link', { name: 'Sobre o nome' })).toHaveAttribute('href', '/sobre-o-nome');
  });
});
