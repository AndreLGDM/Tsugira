import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import ProtectedRoute from './ProtectedRoute';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };

// /meus-dados aceita qualquer perfil (05-arquitetura.md, Rotas do frontend); o caso de perfil errado fica em App.test.jsx
function TelaDeLogin() {
  const { state } = useLocation();
  return <p>Tela de login{state?.destino ? `, destino ${state.destino}` : ''}</p>;
}

function renderizar(caminho = '/meus-dados') {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <SessaoProvider>
        <Routes>
          <Route
            path="/meus-dados"
            element={
              <ProtectedRoute>
                <p>Conteúdo protegido</p>
              </ProtectedRoute>
            }
          />
          <Route path="/entrar" element={<TelaDeLogin />} />
        </Routes>
      </SessaoProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => vi.resetAllMocks());

describe('ProtectedRoute', () => {
  it('RF-06 / CA-1: sem sessão, leva à tela de login', async () => {
    usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    renderizar();

    expect(await screen.findByText(/^Tela de login/)).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
  });

  it('RF-04 / CA-8: sem sessão, leva ao login com state.destino igual ao caminho pedido, com consulta e fragmento', async () => {
    usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    renderizar('/meus-dados?aba=senha#troca');

    expect(await screen.findByText('Tela de login, destino /meus-dados?aba=senha#troca')).toBeInTheDocument();
  });

  it('RF-06 / CA-1: enquanto a sessão está sendo recuperada, não leva ao login nem mostra a página', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    expect(screen.queryByText(/^Tela de login/)).not.toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
  });

  it('com sessão válida, mostra a página protegida', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar();

    expect(await screen.findByText('Conteúdo protegido')).toBeInTheDocument();
    expect(screen.queryByText(/^Tela de login/)).not.toBeInTheDocument();
  });
});
