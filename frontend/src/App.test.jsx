import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('./services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('./services/authService', () => ({ default: authService, ...authService }));

import App from './App';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };

// o App monta o roteador do navegador: o caminho inicial vem do endereço da janela
function abrir(caminho) {
  window.history.pushState({}, '', caminho);
  return render(<App />);
}

function navegarPara(caminho) {
  act(() => {
    window.history.pushState({}, '', caminho);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.sair.mockResolvedValue(undefined);
});

describe('App', () => {
  it('RNF-02: a página tem cabeçalho, navegação, conteúdo principal e rodapé', async () => {
    abrir('/');

    expect(await screen.findByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('UC-01: /cadastro abre o cadastro de cidadão', async () => {
    abrir('/cadastro');

    expect(await screen.findByRole('checkbox', { name: 'Li o aviso de privacidade e concordo com o uso dos meus dados.' })).toBeInTheDocument();
  });

  it('UC-03: /entrar abre a tela de login', async () => {
    abrir('/entrar');

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('RF-04 / CA-1: depois de entrar, a tela mostra o menu do perfil', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    abrir('/entrar');

    await user.type(await screen.findByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/senha/i), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
  });

  it('RF-04 / CA-5, RF-06 / CA-1: visitante que abre "Minhas inscrições" vai para a tela de login', async () => {
    abrir('/minhas-inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });

  it('RF-04 / CA-5: depois de "Sair", volta à página inicial sem o menu, e "Minhas inscrições" leva ao login', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/minhas-inscricoes');

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();

    navegarPara('/minhas-inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
  });

  it('RF-06 / CA-6: CIDADAO que abre uma página de administração vê "Você não tem permissão para acessar esta página."', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/admin/organizacoes');

    expect(await screen.findByText('Você não tem permissão para acessar esta página.')).toBeInTheDocument();
  });
});
