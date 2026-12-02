import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('./services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('./services/authService', () => ({ default: authService, ...authService }));
// RF-01 / CA-18: a fábrica de cada mock roda quando o pacote do medidor é importado pela primeira vez e marca a importação
const medidor = vi.hoisted(() => ({ carregados: [] }));
vi.mock('@zxcvbn-ts/core', () => {
  medidor.carregados.push('core');
  return { ZxcvbnFactory: class { check() { return { score: 0 }; } } };
});
vi.mock('@zxcvbn-ts/language-common', () => {
  medidor.carregados.push('language-common');
  return { adjacencyGraphs: {}, dictionary: {} };
});
vi.mock('@zxcvbn-ts/language-en', () => {
  medidor.carregados.push('language-en');
  return { dictionary: {}, translations: {} };
});
vi.mock('@zxcvbn-ts/language-pt-br', () => {
  medidor.carregados.push('language-pt-br');
  return { dictionary: {}, translations: {} };
});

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

// A importação de um módulo acontece uma vez por arquivo de teste: este bloco vem antes de qualquer teste que abra
// /cadastro, e os testes de / e /entrar vêm antes do de /cadastro (o Vitest roda os testes de um arquivo em ordem).
// Se o App, a página ou o RegrasDaSenha importassem o medidor de forma estática, os pacotes já estariam marcados
// ao importar o App, e os dois primeiros testes falhariam.
describe('App, RF-01 / CA-18: pacotes do medidor de força', () => {
  it('RF-01 / CA-18: abrir a página inicial não baixa os pacotes do medidor', async () => {
    abrir('/');

    expect(await screen.findByRole('main')).toBeInTheDocument();
    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    expect(medidor.carregados).toEqual([]);
  });

  it('RF-01 / CA-18: abrir o login e digitar a senha não baixa os pacotes do medidor', async () => {
    const user = userEvent.setup();
    abrir('/entrar');

    await user.type(await screen.findByLabelText(/^Senha/), 'Tsugira#2026a');

    expect(medidor.carregados).toEqual([]);
  });

  it('RF-01 / CA-18: abrir o cadastro baixa os quatro pacotes do medidor', async () => {
    abrir('/cadastro');

    await waitFor(() => expect([...medidor.carregados].sort()).toEqual(['core', 'language-common', 'language-en', 'language-pt-br']));
  });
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
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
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

  it('RF-28 / CA-1: na página inicial, o cabeçalho mostra a marca "TSUGIRA" e o slogan, e o título da aba é o exato', async () => {
    document.title = '';
    abrir('/');

    const cabecalho = await screen.findByRole('banner');
    expect(within(cabecalho).getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
    expect(within(cabecalho).getByText(SLOGAN)).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(TITULO_ABA));
  });

  it('RF-28 / CA-2: na página inicial, o conteúdo principal mostra a marca "TSUGIRA" e a frase de destaque', async () => {
    abrir('/');

    const principal = await screen.findByRole('main');
    expect(within(principal).getByText(FRASE)).toBeInTheDocument();
    expect(within(principal).getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
  });

  it('RF-28 / CA-3: visitante escolhe "Sobre o nome" no rodapé e vê a página sem pedir login', async () => {
    const user = userEvent.setup();
    abrir('/');

    await user.click(within(await screen.findByRole('contentinfo')).getByRole('link', { name: 'Sobre o nome' }));

    await waitFor(() => expect(window.location.pathname).toBe('/sobre-o-nome'));
    await esperarSobreONomeCompleto();
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RF-28 / CA-4: %s em /sobre-o-nome vê o conteúdo, o slogan no cabeçalho e o link no rodapé', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue({ ...CIDADAO, perfil });
    abrir('/sobre-o-nome');

    await screen.findByRole('button', { name: 'Sair' });
    expect(window.location.pathname).toBe('/sobre-o-nome');
    await esperarSobreONomeCompleto();
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Sobre o nome' })).toHaveAttribute('href', '/sobre-o-nome');
  });

  it('RF-28 / CA-5: com a API fora do ar, /sobre-o-nome aparece completo, com o slogan e sem mensagem de erro', async () => {
    usuarioService.buscarEu.mockRejectedValue(erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.'));
    abrir('/sobre-o-nome');

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    await esperarSobreONomeCompleto();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/não foi possível conectar/i)).not.toBeInTheDocument();
  });
});

const SLOGAN = 'A reconstrução de uma sociedade mais justa.';
const TITULO_ABA = 'Tsugira — A reconstrução de uma sociedade mais justa.';
const FRASE = 'Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.';

// RF-28 / CA-3: o conteúdo da página "Sobre o nome", com o slogan do CA-1 no cabeçalho
async function esperarSobreONomeCompleto() {
  const principal = await screen.findByRole('main');
  expect(await within(principal).findByRole('heading', { level: 1, name: 'Sobre o nome' })).toBeInTheDocument();
  expect(within(principal).getByText(FRASE)).toBeInTheDocument();
  for (const titulo of ['Tsugi', 'Ra', 'Reconstruir sem esconder']) {
    expect(within(principal).getByRole('heading', { level: 2, name: titulo })).toBeInTheDocument();
  }
  expect(within(principal).getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
  expect(within(principal).getByText(SLOGAN)).toBeInTheDocument();
  expect(principal.textContent).not.toMatch(/ODS/);
  expect(within(screen.getByRole('banner')).getByText(SLOGAN)).toBeInTheDocument();
}
