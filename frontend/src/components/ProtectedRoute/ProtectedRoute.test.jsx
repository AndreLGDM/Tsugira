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

// Fatia 2: state.telaProtegida (RF-06 / CA-9) e o título da aba das telas sem h1 próprio (RNF-10 / CA-14)
describe('ProtectedRoute, fatia 2', () => {
  function EstadoDoLogin() {
    const { state } = useLocation();
    return <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>;
  }

  function renderizarCom(perfis, caminho = '/minha-organizacao') {
    return render(
      <MemoryRouter initialEntries={[caminho]}>
        <SessaoProvider>
          <Routes>
            <Route
              path="/minha-organizacao"
              element={
                <ProtectedRoute perfis={perfis}>
                  <p>Conteúdo protegido</p>
                </ProtectedRoute>
              }
            />
            <Route path="/entrar" element={<EstadoDoLogin />} />
          </Routes>
        </SessaoProvider>
      </MemoryRouter>,
    );
  }

  // acompanhou o contrato (Fase 6, item 7; RF-06 / CA-9): o mesmo estado leva também state.focarTitulo
  it('RF-06 / CA-9: sem sessão, leva ao login com state.telaProtegida e state.focarTitulo', async () => {
    usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    renderizarCom(['ORGANIZACAO']);

    const estado = JSON.parse((await screen.findByLabelText('Estado da navegação')).textContent);
    expect(estado).toEqual({ destino: '/minha-organizacao', telaProtegida: true, focarTitulo: true });
    expect(estado).not.toHaveProperty('sessaoExpirada');
  });

  it('RNF-10 / CA-14: Carregando e Sem permissão no título da aba (carregando)', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    renderizarCom(['ORGANIZACAO']);

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Carregando · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });

  it('RNF-10 / CA-14: Carregando e Sem permissão no título da aba (sem permissão)', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizarCom(['ORGANIZACAO']);

    expect(await screen.findByText('Esta página é de outro tipo de conta.')).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Sem permissão · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
  // Fase 6, item 7 (RF-06 / CA-6; RNF-10 / CA-4, CA-14): a tela "Sem permissão" ganha o título principal, que recebe o foco
  // correção do /gate da Fase 6: o texto diz o motivo e a saída vem logo abaixo, como link para a página inicial
  it('RF-06 / CA-6, RNF-10 / CA-4: com o perfil errado, mostra o h1 "Sem permissão" com tabindex -1 e o foco nele, e logo abaixo "Esta página é de outro tipo de conta." e o link "Ir para a página inicial"', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizarCom(['ORGANIZACAO']);

    const titulo = await screen.findByRole('heading', { level: 1, name: 'Sem permissão' });
    expect(titulo).toHaveAttribute('tabindex', '-1');
    await waitFor(() => expect(titulo).toHaveFocus());
    const mensagem = screen.getByText('Esta página é de outro tipo de conta.');
    expect(titulo.compareDocumentPosition(mensagem) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Ir para a página inicial' });
    expect(link).toHaveAttribute('href', '/');
    expect(mensagem.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByText('Você não tem permissão para acessar esta página.')).not.toBeInTheDocument();
    expect(screen.queryByText('Conteúdo protegido')).not.toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Sem permissão · Tsugira'));
  });
});
