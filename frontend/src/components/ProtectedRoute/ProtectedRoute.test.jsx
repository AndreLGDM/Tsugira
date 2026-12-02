import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import ProtectedRoute from './ProtectedRoute';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };

// /meus-dados aceita qualquer perfil (05-arquitetura.md, Rotas do frontend); o caso de perfil errado fica em App.test.jsx
function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/meus-dados']}>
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
          <Route path="/entrar" element={<p>Tela de login</p>} />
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

    expect(await screen.findByText('Tela de login')).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
  });

  it('RF-06 / CA-1: enquanto a sessão está sendo recuperada, não leva ao login nem mostra a página', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    expect(screen.queryByText('Tela de login')).not.toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
  });

  it('com sessão válida, mostra a página protegida', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar();

    expect(await screen.findByText('Conteúdo protegido')).toBeInTheDocument();
    expect(screen.queryByText('Tela de login')).not.toBeInTheDocument();
  });
});
