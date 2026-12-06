import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn(), listar: vi.fn() }));
// acesso-e-ajuda: pedirRedefinicao e redefinirSenha entram para os testes de /esqueci-minha-senha e /nova-senha com sessão ativa
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), consultarVazamento: vi.fn(), pedirRedefinicao: vi.fn(), redefinirSenha: vi.fn() }));
vi.mock('./services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('./services/authService', () => ({ default: authService, ...authService }));
// fatia 2: as telas de organização chamam o organizacaoService (classes.md), simulado como os outros serviços
// cenários da fatia 2: o histórico (UC-43) e a consulta de análise da janela de aprovação (UC-44)
const organizacaoService = vi.hoisted(() => ({
  cadastrar: vi.fn(),
  buscarMinha: vi.fn(),
  atualizarMinha: vi.fn(),
  listar: vi.fn(),
  aprovar: vi.fn(),
  rejeitar: vi.fn(),
  listarDecisoes: vi.fn(),
  consultarAnalise: vi.fn(),
  listarMinhasOportunidades: vi.fn(),
}));
vi.mock('./services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
// fatia 3: a tela de categorias do ADMIN chama o categoriaService (classes.md, UC-09 e UC-28 a UC-30)
const categoriaService = vi.hoisted(() => ({ listar: vi.fn(), criar: vi.fn(), atualizar: vi.fn(), remover: vi.fn() }));
vi.mock('./services/categoriaService', () => ({ default: categoriaService, ...categoriaService }));
// fatia 4: a busca, o detalhe, Minhas oportunidades e o formulário chamam o oportunidadeService (classes.md, UC-10, UC-11, UC-15 a UC-18)
const oportunidadeService = vi.hoisted(() => ({
  buscar: vi.fn(),
  detalhar: vi.fn(),
  criar: vi.fn(),
  atualizar: vi.fn(),
  remover: vi.fn(),
}));
vi.mock('./services/oportunidadeService', () => ({ default: oportunidadeService, ...oportunidadeService }));
// fatia 5: Minhas inscrições e a lista de inscritos chamam o inscricaoService (classes.md, UC-19 a UC-24)
const inscricaoService = vi.hoisted(() => ({
  criar: vi.fn(),
  listarMinhas: vi.fn(),
  atualizarMensagem: vi.fn(),
  cancelar: vi.fn(),
  listarPorOportunidade: vi.fn(),
  alterarStatus: vi.fn(),
}));
vi.mock('./services/inscricaoService', () => ({ default: inscricaoService, ...inscricaoService }));
// cidade pela lista do IBGE: o CampoDeCidade de Minha organização pede a lista da UF a municipioService.listarPorUf
const municipioService = vi.hoisted(() => ({ listarPorUf: vi.fn() }));
vi.mock('./services/municipioService', () => ({ default: municipioService, ...municipioService }));
// RF-01 / CA-18: a fábrica de cada mock roda quando o pacote do medidor é importado pela primeira vez e marca a importação
const medidor = vi.hoisted(() => ({ carregados: [] }));
vi.mock('@zxcvbn-ts/core', () => {
  medidor.carregados.push('core');
  return { ZxcvbnFactory: class { check() { return { score: 0, feedback: { warning: null, suggestions: [] }, sequence: [] }; } } };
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

import { existsSync, readFileSync } from 'node:fs';
import App from './App';
// o apiClient é o de verdade: o 401 de uma chamada qualquer chega ao SessaoProvider pela função de aoReceber401 (RF-06 / CA-7)
import apiClient from './services/apiClient';
// RNF-08 / CA-4: o Layout lê o campo demonstracao de indicadorService.consultar(); o bloco do aviso substitui a função com vi.spyOn
import indicadorService from './services/indicadorService';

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

// ajustes de interface: "Sair" e os itens do perfil ficam no menu suspenso "Minha conta"; os do ADMIN, em "Administração"
async function abrirMenu(user, nome) {
  const botao = await within(screen.getByRole('navigation', { name: 'Principal' })).findByRole('button', { name: nome });
  if (botao.getAttribute('aria-expanded') !== 'true') await user.click(botao);
}
async function sairPeloMenu(user) {
  await abrirMenu(user, 'Minha conta');
  await user.click(screen.getByRole('button', { name: 'Sair' }));
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.sair.mockResolvedValue(undefined);
  authService.consultarVazamento.mockResolvedValue({ vazada: false });
  municipioService.listarPorUf.mockResolvedValue([
    { codigo: 2611606, nome: 'Recife' },
    { codigo: 2609600, nome: 'Olinda' },
  ]);
  inscricaoService.listarMinhas.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
  inscricaoService.listarPorOportunidade.mockResolvedValue({
    vagas: 30,
    vagasPreenchidas: 0,
    inscricoes: { conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 },
  });
});

afterEach(() => vi.unstubAllGlobals());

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
    // decisão (a) do PR 4: depois do login, o entrar pergunta "quem sou eu" e guarda essa resposta
    usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockResolvedValueOnce(CIDADAO);
    const user = userEvent.setup();
    abrir('/entrar');

    await user.type(await screen.findByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await abrirMenu(user, 'Minha conta');
    expect(await screen.findByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
  });

  it('RF-04 / CA-5, RF-06 / CA-1: visitante que abre "Minhas inscrições" vai para a tela de login', async () => {
    abrir('/minhas-inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
  });

  // RNF-10 / CA-15 revisou RF-04 / CA-5 e RNF-10 / CA-4: a mensagem vai num aviso passageiro, que não recebe o foco;
  // a troca de tela segue CA-4, com o foco no título principal da página inicial
  it('RF-04 / CA-5, RNF-10 / CA-15: depois de Sair, volta à página inicial sem o menu, com Você saiu da sua conta. num aviso passageiro, e Minhas inscrições leva ao login', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/minhas-inscricoes');

    await sairPeloMenu(user);

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    const mensagem = await screen.findByRole('status');
    expect(mensagem).toHaveTextContent('Você saiu da sua conta.');
    expect(mensagem).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
    // reconsulta a cada tentativa: o h1 da tela anterior pode ainda estar no DOM logo depois da troca de rota
    await waitFor(() => expect(within(screen.getByRole('main')).getByRole('heading', { level: 1 })).toHaveFocus());
    expect(mensagem).not.toHaveFocus();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();

    navegarPara('/minhas-inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
  });

  // RNF-10 / CA-15, regra 12 de interface: o aviso aparece no topo, logo abaixo do cabeçalho, onde ficou o "Sair";
  // no DOM ele fica num contêiner entre o <header> e o <main>, nunca dentro da página
  it('RNF-10 / CA-15: o Toast de Sair fica no contêiner de avisos, logo depois do cabeçalho e antes do conteúdo principal', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/minhas-inscricoes');

    await sairPeloMenu(user);

    const mensagem = await screen.findByRole('status');
    const avisos = screen.getByRole('banner').nextElementSibling;
    expect(avisos).toContainElement(mensagem);
    expect(avisos.nextElementSibling).toBe(screen.getByRole('main'));
    expect(screen.getByRole('main')).not.toContainElement(mensagem);
  });

  it('RF-06 / CA-6: CIDADAO que abre uma página de administração vê "Você não tem permissão para acessar esta página."', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/admin/organizacoes');

    expect(await screen.findByText('Você não tem permissão para acessar esta página.')).toBeInTheDocument();
  });

  it('RF-28 / CA-1: na página inicial, o cabeçalho mostra a marca "TSUGIRA" e o slogan, e o título da aba é o exato', async () => {
    document.querySelectorAll('title').forEach((t) => t.remove());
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

    await screen.findByRole('button', { name: 'Minha conta' });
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

describe('App, PR 4 (base de usabilidade)', () => {
  const MSG_SESSAO_EXPIRADA = 'Sua sessão terminou por inatividade. Entre de novo para continuar.';
  // Fase 6, item 4 (RF-01 / CA-14): a frase manda ao caso da Ajuda
  const CONFIRA_O_EMAIL =
    'Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, veja o que fazer na Ajuda.';

  async function entrarComoMaria(user) {
    await user.type(await screen.findByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
  }

  // o login responde 200 e o buscarEu do entrar devolve a conta (decisão (a) do PR 4)
  function loginAceito() {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
  }

  // achado da revisão de experiência do PR 4: o Layout renderiza <ScrollRestoration />. No jsdom não há rolagem de verdade;
  // o efeito observável é a chamada a window.scrollTo, que é só o que o ScrollRestoration faz (conferido na documentação da
  // biblioteca: tela nova, scrollTo(0, 0); voltar, scrollTo(0, posição guardada))
  describe('rolagem (RNF-10 / CA-4, Layout com ScrollRestoration)', () => {
    let scrollTo;
    beforeEach(() => {
      scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    });
    afterEach(() => {
      scrollTo.mockRestore();
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    });

    it('RNF-10 / CA-4: depois de rolar a página inicial, a tela nova (Ajuda, pelo rodapé) abre no topo', async () => {
      const user = userEvent.setup();
      abrir('/');
      const rodape = await screen.findByRole('contentinfo');
      Object.defineProperty(window, 'scrollY', { value: 600, configurable: true });
      scrollTo.mockClear();

      await user.click(within(rodape).getByRole('link', { name: 'Ajuda' }));

      await waitFor(() => expect(window.location.pathname).toBe('/ajuda'));
      await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(0, 0));
    });

    it('RNF-10 / CA-4: voltar no navegador devolve a posição de antes', async () => {
      const user = userEvent.setup();
      abrir('/');
      const rodape = await screen.findByRole('contentinfo');
      Object.defineProperty(window, 'scrollY', { value: 600, configurable: true });
      await user.click(within(rodape).getByRole('link', { name: 'Ajuda' }));
      await waitFor(() => expect(window.location.pathname).toBe('/ajuda'));
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
      scrollTo.mockClear();

      act(() => window.history.back());

      await waitFor(() => expect(window.location.pathname).toBe('/'));
      await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(0, 600));
    });
  });

  it('RNF-10 / CA-3: /pagina-que-nao-existe mostra cabeçalho, rodapé, "Página não encontrada." e o link que volta à página inicial', async () => {
    const user = userEvent.setup();
    abrir('/pagina-que-nao-existe');

    expect(await screen.findByRole('heading', { level: 1, name: 'Página não encontrada.' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Voltar para a página inicial' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
  });

  it('RNF-10 / CA-1: o rodapé tem "Sobre o nome" e "Ajuda", e o cabeçalho não tem "Sobre o nome"', async () => {
    abrir('/');

    const rodape = await screen.findByRole('contentinfo');
    expect(within(rodape).getByRole('link', { name: 'Sobre o nome' })).toHaveAttribute('href', '/sobre-o-nome');
    expect(within(rodape).getByRole('link', { name: 'Ajuda' })).toHaveAttribute('href', '/ajuda');
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(within(screen.getByRole('banner')).queryByRole('link', { name: 'Sobre o nome' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-2: enquanto a sessão não responde, o cabeçalho mostra a marca e o slogan, sem "Entrar"', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    abrir('/');

    const cabecalho = await screen.findByRole('banner');
    expect(within(cabecalho).getByRole('img', { name: 'Tsugira' })).toBeInTheDocument();
    expect(within(cabecalho).getByText(SLOGAN)).toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
  });

  it('RF-32 / CA-1: o visitante escolhe "Ajuda" no rodapé e vê a página sem pedir login', async () => {
    const user = userEvent.setup();
    abrir('/');

    await user.click(within(await screen.findByRole('contentinfo')).getByRole('link', { name: 'Ajuda' }));

    await waitFor(() => expect(window.location.pathname).toBe('/ajuda'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Ajuda' })).toBeInTheDocument();
    expect(screen.getByText('Minha conta foi desativada')).toBeInTheDocument();
  });

  // RF-32 / CA-4 (acesso-e-ajuda): o caso "Cadastrei o e-mail errado" é de CIDADAO e ORGANIZACAO; o ADMIN tem o caso próprio, abaixo
  // acompanhou o contrato (Fase 6, item 4; RF-32 / CA-4): "Cadastrei o e-mail errado" deu lugar a "Cadastrei o e-mail ou a data de nascimento errados"
  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-32 / CA-1, CA-4: logado como %s, /ajuda abre sem pedir login, com "Cadastrei o e-mail ou a data de nascimento errados"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue({ ...CIDADAO, perfil });
    abrir('/ajuda');

    await screen.findByRole('button', { name: 'Minha conta' });
    expect(window.location.pathname).toBe('/ajuda');
    expect(screen.getByRole('heading', { level: 1, name: 'Ajuda' })).toBeInTheDocument();
    expect(await screen.findByText('Cadastrei o e-mail ou a data de nascimento errados')).toBeInTheDocument();
    expect(screen.queryByText('Cadastrei o e-mail errado')).not.toBeInTheDocument();
  });

  it('RF-32 / CA-1, CA-4: logado como ADMIN, /ajuda abre sem pedir login, só com "Quero trocar minha senha" e nenhum caso de quem escreve à equipe', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...CIDADAO, perfil: 'ADMIN' });
    abrir('/ajuda');

    await screen.findByRole('button', { name: 'Minha conta' });
    expect(window.location.pathname).toBe('/ajuda');
    expect(screen.getByRole('heading', { level: 1, name: 'Ajuda' })).toBeInTheDocument();
    expect(await screen.findByText('Quero trocar minha senha')).toBeInTheDocument();
    expect(screen.getByText('Escreva para a equipe')).toBeInTheDocument();
    for (const caso of ['Cadastrei o e-mail errado', 'Minha conta foi desativada', 'Minha organização foi rejeitada e eu discordo', 'Não recebo o e-mail para criar uma nova senha']) {
      expect(screen.queryByText(caso)).not.toBeInTheDocument();
    }
  });

  it('RF-01 / CA-10: no cadastro, "Já tem conta? Entrar" leva ao login sem enviar nada', async () => {
    const user = userEvent.setup();
    abrir('/cadastro');

    await user.click(within(await screen.findByRole('main')).getByRole('link', { name: /Entrar$/ }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-04 / CA-7: no login, "Ainda não tem conta? Criar conta" leva ao cadastro de cidadão', async () => {
    const user = userEvent.setup();
    abrir('/entrar');

    await user.click(within(await screen.findByRole('main')).getByRole('link', { name: /Criar conta$/ }));

    await waitFor(() => expect(window.location.pathname).toBe('/cadastro'));
  });

  // acompanhou o contrato (Fase 6, item 4; RF-01 / CA-14): o link passou a "veja o que fazer na Ajuda", para o caso de e-mail ou data errados
  it('RF-01 / CA-11, CA-14: do cadastro aceito ao login com a mensagem, o e-mail e o foco em "Senha"; "veja o que fazer na Ajuda" leva ao caso da Ajuda, com o foco no título dele; sem sessão aberta', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    abrir('/cadastro');

    await user.type(await screen.findByLabelText(/nome/i), 'Maria Souza');
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText(/^Confirmar senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText('Dia'), '10');
    await user.type(screen.getByLabelText('Mês'), '5');
    await user.type(screen.getByLabelText('Ano'), '1990');
    await user.click(screen.getByRole('checkbox', { name: 'Li o aviso de privacidade e concordo com o uso dos meus dados.' }));
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('maria@exemplo.com');
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('');
    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText((_c, el) => el.textContent.replace(/\s+/g, ' ').trim() === CONFIRA_O_EMAIL && el.tagName !== 'MAIN' && !el.contains(screen.getByLabelText(/^Senha/)))).toBeInTheDocument();

    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'veja o que fazer na Ajuda' }));

    await waitFor(() => expect(window.location.pathname).toBe('/ajuda'));
    expect(window.location.hash).toBe('#email-ou-data-errados');
    expect(await screen.findByRole('heading', { level: 1, name: 'Ajuda' })).toBeInTheDocument();
    await waitFor(() => expect(document.activeElement).toBe(document.getElementById('email-ou-data-errados')));
    expect(document.activeElement.textContent).toMatch(/Cadastrei o e-mail ou a data de nascimento errados/);

    navegarPara('/minhas-inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-04 / CA-8: o visitante que abriu "Minhas inscrições" e foi levado ao login volta a ela depois de entrar', async () => {
    const user = userEvent.setup();
    abrir('/minhas-inscricoes');
    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    loginAceito();

    await entrarComoMaria(user);

    await waitFor(() => expect(window.location.pathname).toBe('/minhas-inscricoes'));
  });

  it('RNF-10 / CA-4: quem entra direto pela tela de login vai para a página inicial, com o foco no título dela', async () => {
    const user = userEvent.setup();
    abrir('/entrar');
    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    loginAceito();

    await entrarComoMaria(user);

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    // reconsulta a cada tentativa: o h1 da tela de login pode ainda estar no DOM logo depois da troca de rota
    await waitFor(() => expect(within(screen.getByRole('main')).getByRole('heading', { level: 1 })).toHaveFocus());
  });

  it('RF-06 / CA-7: com a pessoa logada, o 401 de uma chamada qualquer leva ao login com "Sua sessão terminou por inatividade. Entre de novo para continuar.", o menu de visitante e, depois de entrar, a tela de origem', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/minhas-inscricoes');
    await screen.findByRole('button', { name: 'Minha conta' });
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ status: 401, detail: 'Sessão inválida.' }), { status: 401, headers: { 'Content-Type': 'application/problem+json' } }),
        ),
      ),
    );

    await act(async () => {
      await apiClient.get('/api/inscricoes/minhas').catch(() => {});
    });

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText(MSG_SESSAO_EXPIRADA)).toBeInTheDocument();
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();

    loginAceito();
    await entrarComoMaria(user);

    await waitFor(() => expect(window.location.pathname).toBe('/minhas-inscricoes'));
    expect(await screen.findByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
  });

  it('RNF-10 / CA-4: com a pessoa logada, o 401 de uma chamada qualquer leva ao login de sessão expirada com o foco em "E-mail"', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/minhas-inscricoes');
    await screen.findByRole('button', { name: 'Minha conta' });
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ status: 401, detail: 'Sessão inválida.' }), { status: 401, headers: { 'Content-Type': 'application/problem+json' } }),
        ),
      ),
    );

    await act(async () => {
      await apiClient.get('/api/inscricoes/minhas').catch(() => {});
    });

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText(MSG_SESSAO_EXPIRADA)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText(/^E-mail/)).toHaveFocus());
  });
});

const SLOGAN = 'A reconstrução de uma sociedade mais justa.';
// RF-28 / CA-1 (decisão do usuário, 2026-12-05): o título da aba da página inicial é só "Tsugira"
const TITULO_ABA = 'Tsugira';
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

// Fatia 2: rotas das telas de organização, "Entre para ver esta página." (RF-06 / CA-9) e o título da aba (RNF-10 / CA-14)
describe('App, fatia 2', () => {
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const ADMIN = { id: 9, nome: 'Equipe Tsugira', email: 'admin@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
  const titulos = () => document.querySelectorAll('title');

  it('UC-02: /cadastro/organizacao abre o cadastro de organização sem pedir login', async () => {
    abrir('/cadastro/organizacao');

    expect(await screen.findByRole('heading', { level: 1, name: 'Cadastrar organização' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/cadastro/organizacao');
  });

  it('RF-03 / CA-7 (pedido 16), RNF-10 / CA-18: no login, "Criar conta" e depois a aba "Para uma organização" levam ao cadastro de organização', async () => {
    const user = userEvent.setup();
    abrir('/entrar');

    expect(await screen.findByRole('heading', { level: 1, name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cadastrar uma organização' })).not.toBeInTheDocument();
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Criar conta' }));
    await user.click(await screen.findByRole('link', { name: /Para uma organização/ }));

    await waitFor(() => expect(window.location.pathname).toBe('/cadastro/organizacao'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Cadastrar organização' })).toBeInTheDocument();
  });

  it('RF-06 / CA-9: de /minha-organizacao, sem sessão, ao login com a mensagem "Entre para ver esta página."', async () => {
    abrir('/minha-organizacao');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText('Entre para ver esta página.')).toBeInTheDocument();
    expect(screen.queryByText('Sua sessão terminou por inatividade. Entre de novo para continuar.')).not.toBeInTheDocument();
  });

  it('RF-06 / CA-9: o login aberto pelo menu "Entrar" não mostra "Entre para ver esta página."', async () => {
    const user = userEvent.setup();
    abrir('/');

    await user.click(await screen.findByRole('link', { name: 'Entrar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByText('Entre para ver esta página.')).not.toBeInTheDocument();
  });

  it('UC-13: ORGANIZACAO abre /minha-organizacao e vê o perfil da organização', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    organizacaoService.buscarMinha.mockResolvedValue({
      id: 7,
      nome: 'Coletivo Travessia',
      descricao: 'Oficinas gratuitas de documentação e renda.',
      cidade: 'Recife',
      uf: 'PE',
      link: null,
      status: 'APROVADA',
      motivoRejeicao: null,
      criadoEm: '2026-12-01T10:00:00',
    });
    abrir('/minha-organizacao');

    expect(await screen.findByRole('heading', { level: 1, name: 'Minha organização' })).toBeInTheDocument();
    expect(await screen.findByDisplayValue('Coletivo Travessia')).toBeInTheDocument();
  });

  it('UC-25, RF-08 / CA-10: ADMIN abre /admin/organizacoes e vê a lista vazia com a orientação', async () => {
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    organizacaoService.listar.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    abrir('/admin/organizacoes');

    expect(await screen.findByRole('heading', { level: 1, name: 'Organizações' })).toBeInTheDocument();
    // cenários da fatia 2 (RF-08 / CA-31): sem status no endereço, a lista abre com o filtro Pendente
    expect(await screen.findByText('Nenhuma organização esperando análise. Escolha outro status para ver as já analisadas.')).toBeInTheDocument();
  });

  it('RF-06 / CA-6: ORGANIZACAO que abre /admin/organizacoes vê "Você não tem permissão para acessar esta página."', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    abrir('/admin/organizacoes');

    expect(await screen.findByText('Você não tem permissão para acessar esta página.')).toBeInTheDocument();
    expect(organizacaoService.listar).not.toHaveBeenCalled();
  });

  it('RF-06 / CA-6: CIDADAO que abre /minha-organizacao vê "Você não tem permissão para acessar esta página."', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/minha-organizacao');

    expect(await screen.findByText('Você não tem permissão para acessar esta página.')).toBeInTheDocument();
    expect(organizacaoService.buscarMinha).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-14: cada tela define o título da aba', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/');

    // a página inicial, com o título de RF-28 / CA-1
    await waitFor(() => expect(document.title).toBe(TITULO_ABA));
    expect(titulos()).toHaveLength(1);

    // acesso-e-ajuda (RF-04 / CA-13): com sessão, /cadastro e /entrar desviam; os títulos delas estão no teste do visitante, abaixo
    for (const [caminho, titulo] of [
      ['/sobre-o-nome', 'Sobre o nome · Tsugira'],
      ['/ajuda', 'Ajuda · Tsugira'],
      ['/pagina-que-nao-existe', 'Página não encontrada · Tsugira'],
      // fatia 5: Minhas inscrições deixou de ser o marcador emBreve ("Nome da tela · Tsugira", RNF-10 / CA-14)
      ['/minhas-inscricoes', 'Minhas inscrições · Tsugira'],
      ['/', TITULO_ABA],
    ]) {
      navegarPara(caminho);
      await waitFor(() => expect(document.title).toBe(titulo));
      expect(titulos()).toHaveLength(1);
    }
  });

  it('RNF-10 / CA-14: as telas de acesso, abertas pelo visitante, definem o título da aba', async () => {
    abrir('/');
    await waitFor(() => expect(document.title).toBe(TITULO_ABA));

    for (const [caminho, titulo] of [
      ['/cadastro', 'Criar conta · Tsugira'],
      ['/entrar', 'Entrar · Tsugira'],
    ]) {
      navegarPara(caminho);
      await waitFor(() => expect(document.title).toBe(titulo));
      expect(titulos()).toHaveLength(1);
    }
  });

  it('RNF-10 / CA-14: o App não atribui document.title: sem tela, nenhum título é posto por ele', async () => {
    document.querySelectorAll('title').forEach((t) => t.remove());
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    abrir('/minhas-inscricoes');

    // enquanto a sessão carrega, só o ProtectedRoute define o título
    await waitFor(() => expect(document.title).toBe('Carregando · Tsugira'));
    expect(titulos()).toHaveLength(1);
  });

  it('Ícone da aba: o index.html tem <link rel="icon"> apontando para um arquivo que existe em public/', () => {
    const documento = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');
    const icone = documento.querySelector('head link[rel~="icon"]');

    expect(icone, 'o index.html não tem <link rel="icon">').not.toBeNull();
    const caminho = icone.getAttribute('href');
    expect(caminho).toMatch(/^\/[^/]/);
    expect(existsSync(`public${caminho}`), `public${caminho} não existe`).toBe(true);
  });
});

// Quarta rodada do portão da fatia 2 (B3): "Sair" no menu com o formulário de Minha organização alterado passa pelo aviso de
// saída antes de encerrar a sessão; "Continuar preenchendo" não pode encerrá-la
describe('App, fatia 2: Sair com Minha organização alterada (RF-04 / CA-5, RNF-10 / CA-7)', () => {
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const cidade = () => screen.getByRole('combobox', { name: /^Cidade/ });

  async function abertaComCidadeAlterada(user) {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    organizacaoService.buscarMinha.mockResolvedValue({
      id: 7,
      nome: 'Coletivo Travessia',
      descricao: 'Oficinas gratuitas de documentação e renda.',
      cidade: 'Recife',
      uf: 'PE',
      link: null,
      status: 'PENDENTE',
      motivoRejeicao: null,
      criadoEm: '2026-12-01T10:00:00',
    });
    abrir('/minha-organizacao');
    await screen.findByDisplayValue('Coletivo Travessia');
    await user.clear(cidade());
    await user.type(cidade(), 'Olinda');
  }

  it('RF-04 / CA-5, RNF-10 / CA-7: com a cidade alterada, "Sair" abre "Sair sem salvar?"; "Continuar preenchendo" não encerra a sessão, mantém o menu do perfil e a cidade', async () => {
    const user = userEvent.setup();
    await abertaComCidadeAlterada(user);

    await sairPeloMenu(user);

    const dialogo = await screen.findByRole('dialog');
    expect(dialogo).toHaveTextContent(/Sair sem salvar\?/);
    await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(authService.sair).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe('/minha-organizacao');
    expect(screen.getByRole('link', { name: 'Minha organização' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
    expect(cidade()).toHaveValue('Olinda');
  });

  it('RF-04 / CA-5, RNF-10 / CA-7: com a cidade alterada, "Sair" e depois "Sair sem salvar" encerra a sessão e vai à página inicial com "Você saiu da sua conta."', async () => {
    const user = userEvent.setup();
    await abertaComCidadeAlterada(user);

    await sairPeloMenu(user);
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => expect(authService.sair).toHaveBeenCalledOnce());
    expect(await screen.findByRole('status')).toHaveTextContent('Você saiu da sua conta.');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: sem alteração em Minha organização, "Sair" sai direto, sem "Sair sem salvar?"', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    organizacaoService.buscarMinha.mockResolvedValue({
      id: 7,
      nome: 'Coletivo Travessia',
      descricao: 'Oficinas gratuitas de documentação e renda.',
      cidade: 'Recife',
      uf: 'PE',
      link: null,
      status: 'PENDENTE',
      motivoRejeicao: null,
      criadoEm: '2026-12-01T10:00:00',
    });
    const user = userEvent.setup();
    abrir('/minha-organizacao');
    await screen.findByDisplayValue('Coletivo Travessia');

    await sairPeloMenu(user);

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(authService.sair).toHaveBeenCalledOnce();
    expect(await screen.findByRole('status')).toHaveTextContent('Você saiu da sua conta.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

// Quinta rodada do portão da fatia 2: a saída que ficou pendente (Sair barrado e "Continuar preenchendo") não pode encerrar a
// sessão mais tarde, ao chegar a uma entrada antiga do histórico com `state.saida` (de uma sessão anterior que saiu na mesma aba);
// a mensagem antiga de saída não reaparece; e, com o menu recolhido do celular, o foco volta ao botão "Menu"
describe('App, fatia 2: saída pendente e entradas antigas do histórico (RF-04 / CA-5, RNF-10 / CA-7, CA-15)', () => {
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const SAIDA_ANTIGA = { mensagem: 'Você saiu da sua conta.', focarTitulo: true, saida: true };
  const cidade = () => screen.getByRole('combobox', { name: /^Cidade/ });

  // o estado no histórico segue o formato do roteador do navegador ({ usr, key, idx }): a entrada anterior é a de uma saída antiga
  function abrirComSaidaAntigaAntes(caminho) {
    window.history.pushState({ usr: SAIDA_ANTIGA, key: 'saida-antiga', idx: 0 }, '', '/');
    window.history.pushState({ usr: null, key: 'atual', idx: 1 }, '', caminho);
    return render(<App />);
  }

  async function cidadeAlterada(user) {
    await screen.findByDisplayValue('Coletivo Travessia');
    await user.clear(cidade());
    await user.type(cidade(), 'Olinda');
  }

  beforeEach(() => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    organizacaoService.buscarMinha.mockResolvedValue({
      id: 7,
      nome: 'Coletivo Travessia',
      descricao: 'Oficinas gratuitas de documentação e renda.',
      cidade: 'Recife',
      uf: 'PE',
      link: null,
      status: 'PENDENTE',
      motivoRejeicao: null,
      criadoEm: '2026-12-01T10:00:00',
    });
    // fatia 4: "Minhas oportunidades" deixou de ser marcador e pede a lista ao abrir
    organizacaoService.listarMinhasOportunidades.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
  });

  const continuaLogada = () => {
    expect(authService.sair).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Minha organização' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
  };

  it('RF-04 / CA-5: "Sair" → "Continuar preenchendo", depois Voltar → "Sair sem salvar" até a entrada antiga com a saída: não encerra a sessão e mantém o menu do perfil', async () => {
    const user = userEvent.setup();
    abrirComSaidaAntigaAntes('/minha-organizacao');
    await cidadeAlterada(user);
    await sairPeloMenu(user);
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Continuar preenchendo' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    act(() => window.history.back());
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => expect(document.title).toBe(TITULO_ABA));
    continuaLogada();
  });

  it('RF-04 / CA-5: "Sair" → "Continuar preenchendo", depois ir a outra tela e voltar no histórico até a entrada antiga com a saída: não encerra a sessão e mantém o menu do perfil', async () => {
    const user = userEvent.setup();
    abrirComSaidaAntigaAntes('/minha-organizacao');
    await cidadeAlterada(user);
    await sairPeloMenu(user);
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Continuar preenchendo' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await abrirMenu(user, 'Minha conta');
    await user.click(screen.getByRole('link', { name: 'Minhas oportunidades' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));
    await waitFor(() => expect(window.location.pathname).toBe('/minhas-oportunidades'));

    act(() => window.history.go(-2));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => expect(document.title).toBe(TITULO_ABA));
    continuaLogada();
  });

  it('RNF-10 / CA-15: logada, voltar no histórico a uma entrada antiga com "Você saiu da sua conta." não mostra o aviso passageiro', async () => {
    abrirComSaidaAntigaAntes('/ajuda');
    await screen.findByRole('button', { name: 'Minha conta' });

    act(() => window.history.back());

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => expect(document.title).toBe(TITULO_ABA));
    expect(screen.queryByText('Você saiu da sua conta.')).not.toBeInTheDocument();
    // a região de anúncio pode existir vazia (W3C ARIA22); o aviso passageiro, não
    screen.queryAllByRole('status').forEach((regiao) => expect(regiao).toHaveTextContent(''));
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
    continuaLogada();
  });

  it('RNF-10 / CA-7, RNF-10 / CA-1: com o menu recolhido do celular, "Sair" → "Continuar preenchendo" devolve o foco ao botão "Menu" (o "Sair" sumiu com o menu)', async () => {
    const user = userEvent.setup();
    abrir('/minha-organizacao');
    await cidadeAlterada(user);
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: 'Sair' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
    expect(authService.sair).not.toHaveBeenCalled();
  });
});

// Sexta rodada do portão da fatia 2 (ux B1): o 401 numa tela protegida que chama a API leva ao login com a mensagem de sessão
// expirada (RF-06 / CA-7), e não com "Entre para ver esta página." (CA-9): a rota protegida que ficou para trás não pode
// trocar a entrada do login por uma com `telaProtegida`. O serviço simulado chama o apiClient de verdade, com o fetch
// respondendo 401, para o aviso chegar ao SessaoProvider como no navegador.
describe('App, fatia 2: sessão expirada numa tela protegida que chama a API (RF-06 / CA-7, CA-9)', () => {
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const ADMIN = { id: 9, nome: 'Equipe Tsugira', email: 'admin@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
  const MSG_EXPIRADA_COM_RASCUNHO = 'Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou.';
  const MSG_EXPIRADA = 'Sua sessão terminou por inatividade. Entre de novo para continuar.';
  const MSG_TELA_PROTEGIDA = 'Entre para ver esta página.';
  const TRAVESSIA = {
    id: 7,
    nome: 'Coletivo Travessia',
    descricao: 'Oficinas gratuitas de documentação e renda.',
    cidade: 'Recife',
    uf: 'PE',
    link: null,
    status: 'PENDENTE',
    motivoRejeicao: null,
    criadoEm: '2026-12-01T10:00:00',
  };

  function apiResponde401() {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ status: 401, detail: 'Sessão inválida.' }), { status: 401, headers: { 'Content-Type': 'application/problem+json' } }),
        ),
      ),
    );
  }

  it('RF-06 / CA-7, CA-8, CA-9: ORGANIZACAO altera a cidade em Minha organização, Salvar volta 401 e o login mostra a sessão expirada com rascunho, não "Entre para ver esta página."', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    organizacaoService.buscarMinha.mockResolvedValue(TRAVESSIA);
    organizacaoService.atualizarMinha.mockImplementation((dados) => apiClient.put('/api/organizacoes/minha', dados));
    const user = userEvent.setup();
    abrir('/minha-organizacao');
    await screen.findByDisplayValue('Coletivo Travessia');
    const cidade = screen.getByRole('combobox', { name: /^Cidade/ });
    await user.clear(cidade);
    await user.type(cidade, 'Olinda');
    apiResponde401();

    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText(MSG_EXPIRADA_COM_RASCUNHO)).toBeInTheDocument();
    // a rota protegida não troca depois a entrada do login: a mensagem continua a de CA-7
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByText(MSG_EXPIRADA_COM_RASCUNHO)).toBeInTheDocument();
    expect(screen.queryByText(MSG_TELA_PROTEGIDA)).not.toBeInTheDocument();
    expect(window.history.state?.usr).toEqual(expect.objectContaining({ sessaoExpirada: true }));
    expect(window.history.state?.usr?.telaProtegida).toBeUndefined();
  });

  it('RF-06 / CA-7, CA-9: ADMIN em Organizações, "Aprovar" volta 401 e o login mostra a sessão expirada sem rascunho, não "Entre para ver esta página."', async () => {
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    organizacaoService.listar.mockResolvedValue({ conteudo: [TRAVESSIA], pagina: 0, tamanho: 20, totalElementos: 1, totalPaginas: 1 });
    // cenários da fatia 2: "Aprovar" abre a janela (RF-08 / CA-19), que consulta a análise (UC-44); o envio é que volta 401
    organizacaoService.consultarAnalise.mockResolvedValue({ organizacao: TRAVESSIA, versao: 0, emailResponsavel: 'ana@exemplo.com', nomesRepetidos: [] });
    organizacaoService.aprovar.mockImplementation((id, dados) => apiClient.post(`/api/organizacoes/${id}/aprovacao`, dados));
    const user = userEvent.setup();
    abrir('/admin/organizacoes');
    const [aprovar] = await screen.findAllByRole('button', { name: 'Aprovar Coletivo Travessia' });
    await user.click(aprovar);
    const janela = await screen.findByRole('dialog');
    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled());
    await user.click(within(janela).getByRole('checkbox', { name: 'Contato confirmado' }));
    await user.type(within(janela).getByRole('textbox', { name: /^Observação/ }), 'Telefone conferido com a coordenadora.');
    apiResponde401();

    await user.click(within(janela).getByRole('button', { name: 'Aprovar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText(MSG_EXPIRADA)).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByText(MSG_EXPIRADA)).toBeInTheDocument();
    expect(screen.queryByText(MSG_EXPIRADA_COM_RASCUNHO)).not.toBeInTheDocument();
    expect(screen.queryByText(MSG_TELA_PROTEGIDA)).not.toBeInTheDocument();
    expect(window.history.state?.usr).toEqual(expect.objectContaining({ sessaoExpirada: true }));
    expect(window.history.state?.usr?.telaProtegida).toBeUndefined();
  });
});

// Sexta rodada do portão da fatia 2 (ux, risco): aberto por http fora de localhost (por exemplo, pelo celular na rede local),
// o navegador não é um contexto seguro e não oferece crypto.randomUUID (só crypto.getRandomValues); "Sair" tem de funcionar
// mesmo assim
describe('App, fatia 2: Sair num navegador sem crypto.randomUUID (RF-04 / CA-5)', () => {
  it('RF-04 / CA-5: sem crypto.randomUUID (contexto não seguro), "Sair" encerra a sessão e vai à página inicial com "Você saiu da sua conta."', async () => {
    const original = globalThis.crypto;
    vi.stubGlobal('crypto', { getRandomValues: (vetor) => original.getRandomValues(vetor) });
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/ajuda');

    await sairPeloMenu(user);

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(await screen.findByRole('status')).toHaveTextContent('Você saiu da sua conta.');
    await waitFor(() => expect(authService.sair).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument());
  });
});

// UC-04, fatia 2: a saída que falha, com a HomePage de verdade (o Navbar.test.jsx não a monta)
describe('App, fatia 2: saída que falha (RF-04 / CA-12)', () => {
  const MSG_FALHA_AO_SAIR =
    'Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos.';

  it('RF-04 / CA-12: com a saída rejeitada, a página inicial não mostra Você saiu da sua conta.; depois de Tentar de novo com sucesso, mostra o aviso passageiro, com o foco no título', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    authService.sair
      .mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.'))
      .mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    abrir('/minhas-inscricoes');

    await sairPeloMenu(user);

    // cenários da fatia 2 (UC-04 reescrito): a navegação só vem depois do 204; com a falha, a tela não muda
    expect(await screen.findByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);
    expect(window.location.pathname).toBe('/minhas-inscricoes');
    expect(screen.queryByText('Você saiu da sua conta.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    const mensagem = await screen.findByRole('status');
    expect(mensagem).toHaveTextContent('Você saiu da sua conta.');
    await waitFor(() => expect(within(screen.getByRole('main')).getByRole('heading', { level: 1 })).toHaveFocus());
    expect(mensagem).not.toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: com a saída rejeitada, abrir Minhas inscrições mantém o aviso de erro e a sessão', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    authService.sair.mockRejectedValueOnce(erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.'));
    const user = userEvent.setup();
    abrir('/ajuda');
    await sairPeloMenu(user);
    expect(await screen.findByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);

    await abrirMenu(user, 'Minha conta');
    // RF-32 / CA-4: a Ajuda do CIDADAO também tem o link "Minhas inscrições"; o deste teste é o do menu
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Minhas inscrições' }));

    await waitFor(() => expect(window.location.pathname).toBe('/minhas-inscricoes'));
    await waitFor(() => expect(document.title).toBe('Minhas inscrições · Tsugira'));
    expect(screen.getByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();
  });
});

// Cenários da fatia 2 (decisões do usuário em 2026-12-03): a rota do histórico (UC-43), a volta do histórico para a lista
// (RF-08 / CA-32) e o 401 na janela de aprovação (RF-08 / CA-30)
describe('App, fatia 2: histórico e aprovação do ADMIN (RF-08 / CA-18, CA-30, CA-32)', () => {
  const ADMIN = { id: 9, nome: 'Equipe Tsugira', email: 'admin@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const SEM_PERMISSAO = 'Você não tem permissão para acessar esta página.';
  const organizacao = (id, extra = {}) => ({
    id,
    nome: `Organização ${id}`,
    descricao: 'Oficinas gratuitas de documentação e renda.',
    cidade: 'Recife',
    uf: 'PE',
    link: null,
    status: 'PENDENTE',
    motivoRejeicao: null,
    criadoEm: '2026-12-01T10:00:00',
    editadoEm: null,
    ultimaDecisao: null,
    ...extra,
  });
  const TRAVESSIA = organizacao(7, { nome: 'Coletivo Travessia' });

  it.each([
    ['ADMIN', ADMIN, true],
    ['ORGANIZACAO', ORGANIZACAO, false],
    ['CIDADAO', CIDADAO, false],
  ])('RF-08 / CA-18: a rota do histórico só abre para o ADMIN (%s)', async (_perfil, usuario, abre) => {
    usuarioService.buscarEu.mockResolvedValue(usuario);
    organizacaoService.listarDecisoes.mockResolvedValue([]);
    abrir('/admin/organizacoes/7/historico');

    if (abre) {
      expect(await screen.findByRole('heading', { level: 1, name: 'Histórico de decisões' })).toBeInTheDocument();
      expect(await screen.findByText('Nenhuma decisão registrada ainda.')).toBeInTheDocument();
      expect(String(organizacaoService.listarDecisoes.mock.calls[0][0])).toBe('7');
    } else {
      expect(await screen.findByText(SEM_PERMISSAO)).toBeInTheDocument();
      expect(organizacaoService.listarDecisoes).not.toHaveBeenCalled();
    }
  });

  it('RF-08 / CA-18: sem sessão, a rota do histórico leva ao login com Entre para ver esta página.', async () => {
    abrir('/admin/organizacoes/7/historico');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText('Entre para ver esta página.')).toBeInTheDocument();
    expect(organizacaoService.listarDecisoes).not.toHaveBeenCalled();
  });

  it('RF-08 / CA-32: voltar do histórico abre a lista na mesma página e com o mesmo filtro', async () => {
    const todas = Array.from({ length: 25 }, (_, i) => organizacao(i + 1, { status: 'REJEITADA', motivoRejeicao: 'Atuação fora do escopo da plataforma.' }));
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) => ({
      conteudo: todas.slice(page * 20, page * 20 + 20),
      pagina: page,
      tamanho: 20,
      totalElementos: 25,
      totalPaginas: 2,
    }));
    organizacaoService.listarDecisoes.mockResolvedValue([]);
    const user = userEvent.setup();
    abrir('/admin/organizacoes?status=REJEITADA&pagina=2');
    expect((await screen.findAllByText('Organização 21'))[0]).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: 'Ver histórico de Organização 21' })[0]);
    expect(await screen.findByRole('heading', { level: 1, name: 'Histórico de decisões' })).toBeInTheDocument();
    expect(screen.getByText('Organização 21')).toBeInTheDocument();

    act(() => window.history.back());

    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    expect(screen.getByLabelText(/^Status/)).toHaveDisplayValue('Rejeitada');
    expect(new URLSearchParams(window.location.search).get('status')).toBe('REJEITADA');
    expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'REJEITADA', page: 1 }));
  });

  it('RF-08 / CA-30: depois do 401 na aprovação, o login mostra Sua sessão terminou por inatividade. Entre de novo para continuar. e, depois de entrar, a lista abre sem janela e sem o que foi preenchido', async () => {
    usuarioService.buscarEu.mockResolvedValueOnce(ADMIN).mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    organizacaoService.listar.mockResolvedValue({ conteudo: [TRAVESSIA], pagina: 0, tamanho: 20, totalElementos: 1, totalPaginas: 1 });
    organizacaoService.consultarAnalise.mockResolvedValue({ organizacao: TRAVESSIA, versao: 0, emailResponsavel: 'ana@exemplo.com', nomesRepetidos: [] });
    organizacaoService.aprovar.mockImplementation((id, dados) => apiClient.post(`/api/organizacoes/${id}/aprovacao`, dados));
    const user = userEvent.setup();
    abrir('/admin/organizacoes');
    await user.click((await screen.findAllByRole('button', { name: 'Aprovar Coletivo Travessia' }))[0]);
    let janela = await screen.findByRole('dialog');
    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled());
    await user.click(within(janela).getByRole('checkbox', { name: 'Contato confirmado' }));
    await user.type(within(janela).getByRole('textbox', { name: /^Observação/ }), 'Telefone conferido com a coordenadora.');
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ status: 401, detail: 'Sessão inválida.' }), { status: 401, headers: { 'Content-Type': 'application/problem+json' } }),
        ),
      ),
    );

    await user.click(within(janela).getByRole('button', { name: 'Aprovar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText('Sua sessão terminou por inatividade. Entre de novo para continuar.')).toBeInTheDocument();
    expect(screen.queryByText('Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou.')).not.toBeInTheDocument();

    authService.entrar.mockResolvedValue({ id: 9, nome: 'Equipe Tsugira', email: 'admin@tsugira.exemplo', perfil: 'ADMIN', ativo: true });
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    await user.type(screen.getByLabelText(/^E-mail/), 'admin@tsugira.exemplo');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/admin/organizacoes'));
    expect((await screen.findAllByText('Coletivo Travessia'))[0]).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('Telefone conferido com a coordenadora.')).not.toBeInTheDocument();
    // reaberta, a janela vem vazia
    await user.click(screen.getAllByRole('button', { name: 'Aprovar Coletivo Travessia' })[0]);
    janela = await screen.findByRole('dialog');
    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled());
    expect(within(janela).getByRole('checkbox', { name: 'Contato confirmado' })).not.toBeChecked();
    expect(within(janela).getByRole('textbox', { name: /^Observação/ })).toHaveValue('');
  });
});

// Fatia 3: a rota /admin/categorias, atrás do ProtectedRoute com perfil ADMIN (RF-09, RF-06 / CA-6, CA-9)
describe('App, fatia 3: categorias do ADMIN (RF-09)', () => {
  const ADMIN = { id: 9, nome: 'Equipe Tsugira', email: 'admin@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const SEM_PERMISSAO = 'Você não tem permissão para acessar esta página.';

  it('UC-09, RF-09 / CA-4: ADMIN abre /admin/categorias e vê o título, as categorias e o título da aba', async () => {
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    categoriaService.listar.mockResolvedValue([{ id: 5, nome: 'Empreendedorismo' }, { id: 4, nome: 'Inclusão digital' }]);
    abrir('/admin/categorias');

    expect(await screen.findByRole('heading', { level: 1, name: 'Categorias' })).toBeInTheDocument();
    expect((await screen.findAllByText('Inclusão digital'))[0]).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Categorias · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });

  it('RF-09: ADMIN chega a Categorias pelo menu "Administração"', async () => {
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    organizacaoService.listar.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    categoriaService.listar.mockResolvedValue([]);
    const user = userEvent.setup();
    abrir('/admin/organizacoes');

    await abrirMenu(user, 'Administração');
    await user.click(await screen.findByRole('link', { name: 'Categorias' }));

    await waitFor(() => expect(window.location.pathname).toBe('/admin/categorias'));
    expect(await screen.findByText("Nenhuma categoria cadastrada. Use 'Nova categoria' para criar a primeira.")).toBeInTheDocument();
  });

  it.each([
    ['ORGANIZACAO', ORGANIZACAO],
    ['CIDADAO', CIDADAO],
  ])('RF-06 / CA-6, RF-09 / CA-9: %s que abre /admin/categorias vê "Você não tem permissão para acessar esta página."', async (_perfil, usuario) => {
    usuarioService.buscarEu.mockResolvedValue(usuario);
    abrir('/admin/categorias');

    expect(await screen.findByText(SEM_PERMISSAO)).toBeInTheDocument();
    expect(categoriaService.listar).not.toHaveBeenCalled();
  });

  it('RF-06 / CA-9: sem sessão, /admin/categorias leva ao login com "Entre para ver esta página."', async () => {
    abrir('/admin/categorias');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText('Entre para ver esta página.')).toBeInTheDocument();
    expect(categoriaService.listar).not.toHaveBeenCalled();
  });
});

describe('App, fatia 4: rotas das oportunidades', () => {
  const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
  const PAGINA_VAZIA = { conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 };
  const APROVADA = {
    id: 7,
    nome: 'Coletivo Travessia',
    descricao: 'Oficinas gratuitas de documentação e renda.',
    cidade: 'Recife',
    uf: 'PE',
    link: null,
    status: 'APROVADA',
    motivoRejeicao: null,
    criadoEm: '2026-12-01T10:00:00',
  };
  const DETALHE = {
    id: 3,
    titulo: 'Curso gratuito de informática básica',
    descricao: 'Aulas de computador para quem nunca usou, com apostila gratuita.',
    link: null,
    organizacaoNome: 'Coletivo Travessia',
    organizacaoDescricao: 'Oficinas gratuitas de documentação e renda.',
    categoriaId: 4,
    categoriaNome: 'Inclusão digital',
    publicoPrioritario: 'GERAL',
    modalidade: 'PRESENCIAL',
    cidade: 'Recife',
    uf: 'PE',
    local: 'Rua da Aurora, 100 — Boa Vista',
    inicio: '2027-01-05T14:00:00',
    prazo: '2026-12-31',
    vagas: 30,
    aberta: true,
    criadaEm: '2026-12-01T10:00:00',
    editadaEm: null,
  };

  beforeEach(() => {
    categoriaService.listar.mockResolvedValue([{ id: 4, nome: 'Inclusão digital' }]);
    oportunidadeService.buscar.mockResolvedValue(PAGINA_VAZIA);
    oportunidadeService.detalhar.mockResolvedValue(DETALHE);
    organizacaoService.buscarMinha.mockResolvedValue(APROVADA);
    organizacaoService.listarMinhasOportunidades.mockResolvedValue(PAGINA_VAZIA);
  });

  // ajustes de interface: na página inicial o menu não tem "Buscar oportunidades" (o conteúdo já tem, RF-17 / CA-4)
  it('UC-10, RNF-10 / CA-1: o visitante escolhe "Buscar oportunidades" no menu de outra tela e abre a busca em /oportunidades, sem login', async () => {
    const user = userEvent.setup();
    abrir('/ajuda');

    await user.click(await within(screen.getByRole('navigation', { name: 'Principal' })).findByRole('link', { name: 'Buscar oportunidades' }));

    await waitFor(() => expect(window.location.pathname).toBe('/oportunidades'));
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalled());
    expect(screen.getByRole('textbox', { name: /^O que você procura\?/ })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /^Cidade/ })).not.toBeInTheDocument();
  });

  it('RF-17 / CA-2: na página inicial, o atalho "Oportunidades para mulheres" abre a busca com o filtro MULHERES', async () => {
    const user = userEvent.setup();
    abrir('/');

    await user.click(await screen.findByRole('link', { name: 'Oportunidades para mulheres' }));

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledWith(expect.objectContaining({ publicoPrioritario: 'MULHERES' })));
    expect(window.location.pathname).toBe('/oportunidades');
  });

  it('UC-11: /oportunidades/3 abre o detalhe sem login', async () => {
    abrir('/oportunidades/3');

    expect(await screen.findByRole('heading', { level: 1, name: DETALHE.titulo })).toBeInTheDocument();
    expect(String(oportunidadeService.detalhar.mock.calls[0][0])).toBe('3');
  });

  it('UC-16: ORGANIZACAO abre /minhas-oportunidades e vê a lista dela', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    abrir('/minhas-oportunidades');

    expect(await screen.findByText('Você ainda não publicou oportunidades.')).toBeInTheDocument();
    expect(organizacaoService.listarMinhasOportunidades).toHaveBeenCalled();
  });

  it('UC-15: ORGANIZACAO abre /minhas-oportunidades/nova e vê o formulário de publicar', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    abrir('/minhas-oportunidades/nova');

    expect(await screen.findByRole('textbox', { name: /^Título/ })).toBeInTheDocument();
    expect(oportunidadeService.detalhar).not.toHaveBeenCalled();
  });

  it('UC-17: ORGANIZACAO abre /minhas-oportunidades/3/editar e vê o formulário preenchido', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    abrir('/minhas-oportunidades/3/editar');

    expect(await screen.findByDisplayValue(DETALHE.titulo)).toBeInTheDocument();
    expect(String(oportunidadeService.detalhar.mock.calls[0][0])).toBe('3');
  });

  it.each(['/minhas-oportunidades', '/minhas-oportunidades/nova', '/minhas-oportunidades/3/editar'])(
    'RF-06 / CA-6, RS-10: CIDADAO que abre %s vê "Você não tem permissão para acessar esta página."',
    async (caminho) => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      abrir(caminho);

      expect(await screen.findByText('Você não tem permissão para acessar esta página.')).toBeInTheDocument();
      expect(oportunidadeService.criar).not.toHaveBeenCalled();
      expect(organizacaoService.listarMinhasOportunidades).not.toHaveBeenCalled();
    },
  );
});

// fatia 5: as rotas novas, protegidas por perfil (05-arquitetura.md, rotas do frontend; RS-10)
describe('App, fatia 5: rotas das inscrições (UC-19, UC-22; RS-10, RF-06 / CA-6)', () => {
  const SEM_PERMISSAO = 'Você não tem permissão para acessar esta página.';
  const ORGANIZACAO = { id: 5, nome: 'Carla Mendes', email: 'carla@exemplo.com', dataNascimento: '1985-03-12', perfil: 'ORGANIZACAO' };

  it('UC-22: CIDADAO abre /minhas-inscricoes e a tela pede a primeira página de listarMinhas', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/minhas-inscricoes');

    expect(await within(await screen.findByRole('main')).findByRole('heading', { level: 1, name: /Minhas inscrições/ })).toBeInTheDocument();
    await waitFor(() => expect(inscricaoService.listarMinhas).toHaveBeenCalled());
    expect(inscricaoService.listarMinhas.mock.calls[0][0]?.page ?? 0).toBe(0);
  });

  it('RS-10, RF-06 / CA-6: ORGANIZACAO que abre /minhas-inscricoes vê a falta de permissão, sem chamar a API', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    abrir('/minhas-inscricoes');

    expect(await screen.findByText(SEM_PERMISSAO)).toBeInTheDocument();
    expect(inscricaoService.listarMinhas).not.toHaveBeenCalled();
  });

  it('UC-19: ORGANIZACAO abre /minhas-oportunidades/3/inscricoes e a tela pede listarPorOportunidade da oportunidade 3', async () => {
    usuarioService.buscarEu.mockResolvedValue(ORGANIZACAO);
    abrir('/minhas-oportunidades/3/inscricoes');

    await waitFor(() => expect(inscricaoService.listarPorOportunidade).toHaveBeenCalled());
    expect(String(inscricaoService.listarPorOportunidade.mock.calls[0][0].oportunidadeId)).toBe('3');
    expect(await screen.findByText('Ainda não há inscrições nesta oportunidade.')).toBeInTheDocument();
  });

  it('RS-10, RF-06 / CA-6: CIDADAO que abre /minhas-oportunidades/3/inscricoes vê a falta de permissão, sem chamar a API', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/minhas-oportunidades/3/inscricoes');

    expect(await screen.findByText(SEM_PERMISSAO)).toBeInTheDocument();
    expect(inscricaoService.listarPorOportunidade).not.toHaveBeenCalled();
  });

  it('RF-06 / CA-1: visitante que abre /minhas-oportunidades/3/inscricoes vai para a tela de login', async () => {
    abrir('/minhas-oportunidades/3/inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(inscricaoService.listarPorOportunidade).not.toHaveBeenCalled();
  });
});

// item 20 dos cenários da fatia 5 (lote do /gate): o destino do login sobrevive à ida pelo cadastro, sempre no estado da navegação (RS-43)
describe('App, fatia 5: do "Inscrever-se" do visitante ao cadastro e de volta ao detalhe (RF-16 / CA-12, RS-43)', () => {
  const DETALHE = {
    id: 3,
    titulo: 'Curso gratuito de informática básica',
    descricao: 'Aulas de computador para quem nunca usou, com apostila gratuita.',
    link: null,
    organizacaoNome: 'Coletivo Travessia',
    organizacaoDescricao: 'Oficinas gratuitas de documentação e renda.',
    categoriaId: 4,
    categoriaNome: 'Inclusão digital',
    publicoPrioritario: 'GERAL',
    modalidade: 'PRESENCIAL',
    cidade: 'Recife',
    uf: 'PE',
    local: 'Rua da Aurora, 100 — Boa Vista',
    inicio: '2027-01-05T14:00:00',
    prazo: '2026-12-31',
    vagas: 30,
    aberta: true,
    criadaEm: '2026-12-01T10:00:00',
    editadaEm: null,
  };

  it('RF-16 / CA-12, RS-43: visitante → "Inscrever-se" → login → "Criar conta" → cadastro concluído → login → volta ao detalhe com o foco em "Inscrever-se", sem destino no endereço', async () => {
    oportunidadeService.detalhar.mockResolvedValue(DETALHE);
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    abrir('/oportunidades/3');

    await user.click(await within(await screen.findByRole('main')).findByRole('link', { name: 'Inscrever-se' }));
    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    await user.click(within(await screen.findByRole('main')).getByRole('link', { name: /Criar conta$/ }));
    await waitFor(() => expect(window.location.pathname).toBe('/cadastro'));
    expect(window.location.search).toBe('');

    await user.type(await screen.findByLabelText(/nome/i), 'Maria Souza');
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText(/^Confirmar senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText('Dia'), '10');
    await user.type(screen.getByLabelText('Mês'), '5');
    await user.type(screen.getByLabelText('Ano'), '1990');
    await user.click(screen.getByRole('checkbox', { name: 'Li o aviso de privacidade e concordo com o uso dos meus dados.' }));
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(window.location.search).toBe('');
    expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeInTheDocument();
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/oportunidades/3'));
    const inscrever = await within(screen.getByRole('main')).findByRole('button', { name: 'Inscrever-se' });
    await waitFor(() => expect(inscrever).toHaveFocus());
  });

  it('RS-43: o destino no endereço do cadastro é ignorado: /cadastro?destino=/oportunidades/3, sem estado, termina na página inicial depois do login', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    abrir('/cadastro?destino=/oportunidades/3');

    await user.type(await screen.findByLabelText(/nome/i), 'Maria Souza');
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText(/^Confirmar senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText('Dia'), '10');
    await user.type(screen.getByLabelText('Mês'), '5');
    await user.type(screen.getByLabelText('Ano'), '1990');
    await user.click(screen.getByRole('checkbox', { name: 'Li o aviso de privacidade e concordo com o uso dos meus dados.' }));
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));
    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    await user.type(await screen.findByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(oportunidadeService.detalhar).not.toHaveBeenCalled();
  });
});

// Fatia 6: rotas novas (UC-05 a UC-08, UC-31, UC-32, UC-36, UC-37, RF-26, RF-30)
describe('App, rotas da fatia 6', () => {
  const ADMIN = { id: 9, nome: 'Carla Mendes', email: 'carla@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
  const SEM_PERMISSAO = 'Você não tem permissão para acessar esta página.';
  const NAO_ENCONTRADA = 'Página não encontrada.';

  it.each([
    ['/como-funciona', 'Como funciona'],
    ['/esqueci-minha-senha', 'Esqueci minha senha'],
    ['/nova-senha', 'Criar nova senha'],
  ])('RF-30, RF-29, RS-09: o visitante abre %s sem pedir login', async (caminho, titulo) => {
    abrir(caminho);

    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeInTheDocument();
    expect(window.location.pathname).toBe(caminho);
  });

  it('RF-26, RS-09: o visitante abre /indicadores sem pedir login nem ver "Página não encontrada."', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    abrir('/indicadores');

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/indicadores');
    expect(screen.queryByText(NAO_ENCONTRADA)).not.toBeInTheDocument();
  });

  it('RF-05, RF-06 / CA-1: o visitante que abre /meus-dados vai para a tela de login', async () => {
    abrir('/meus-dados');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
  });

  it('RF-05: logada, a pessoa abre /meus-dados e vê os próprios dados', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/meus-dados');

    expect(await screen.findByLabelText('E-mail')).toHaveValue('maria@exemplo.com');
    expect(window.location.pathname).toBe('/meus-dados');
  });

  it('RF-25, RS-10, RF-06 / CA-6: o CIDADAO que abre /admin/usuarios vê a mensagem de permissão', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/admin/usuarios');

    expect(await screen.findByText(SEM_PERMISSAO)).toBeInTheDocument();
  });

  it('RF-25: o ADMIN abre /admin/usuarios sem a mensagem de permissão nem "Página não encontrada."', async () => {
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    usuarioService.listar.mockResolvedValue({
      conteudo: [{ id: 3, nome: 'Joana Prado', email: 'joana@exemplo.com', perfil: 'CIDADAO', ativo: true }],
      pagina: 0,
      tamanho: 20,
      totalElementos: 1,
      totalPaginas: 1,
    });
    abrir('/admin/usuarios');

    // espera o conteúdo da tela: o "Carregando..." do ProtectedRoute some e daria corrida
    expect((await screen.findAllByText('joana@exemplo.com')).length).toBeGreaterThan(0);
    expect(screen.queryByText(SEM_PERMISSAO)).not.toBeInTheDocument();
    expect(screen.queryByText(NAO_ENCONTRADA)).not.toBeInTheDocument();
  });
});

// Ajustes de interface: menus suspensos no cabeçalho. Escolher um item fecha o menu e leva o foco ao título da tela de destino
// (o Layout foca o h1 quando a navegação traz state.focarTitulo, RNF-10 / CA-4)
describe('App, ajustes de interface: menus suspensos e foco no título (RNF-10 / CA-17, CA-4)', () => {
  const ADMIN = { id: 9, nome: 'Equipe Tsugira', email: 'admin@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
  const tituloDaTela = () => within(screen.getByRole('main')).getByRole('heading', { level: 1 });

  it('RNF-10 / CA-17: na página inicial, "Buscar oportunidades" está no conteúdo e não no menu Principal', async () => {
    abrir('/');

    await within(screen.getByRole('navigation', { name: 'Principal' })).findByRole('link', { name: 'Entrar' });
    expect(within(screen.getByRole('navigation', { name: 'Principal' })).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });

  it('RNF-10 / CA-17, CA-4: ADMIN escolhe "Categorias" em "Administração": o menu fecha e o foco vai ao título "Categorias"', async () => {
    usuarioService.buscarEu.mockResolvedValue(ADMIN);
    organizacaoService.listar.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    categoriaService.listar.mockResolvedValue([]);
    const user = userEvent.setup();
    abrir('/admin/organizacoes');

    await abrirMenu(user, 'Administração');
    await user.click(screen.getByRole('link', { name: 'Categorias' }));

    await waitFor(() => expect(window.location.pathname).toBe('/admin/categorias'));
    await waitFor(() => expect(tituloDaTela()).toHaveTextContent('Categorias'));
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());
    expect(screen.getByRole('button', { name: 'Administração' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17, CA-4: CIDADAO escolhe "Minhas inscrições" em "Minha conta": o menu fecha e o foco vai ao título da tela', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/ajuda');

    await abrirMenu(user, 'Minha conta');
    // RF-32 / CA-4: a Ajuda do CIDADAO também tem o link "Minhas inscrições"; o deste teste é o do menu
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Minhas inscrições' }));

    await waitFor(() => expect(window.location.pathname).toBe('/minhas-inscricoes'));
    await waitFor(() => expect(tituloDaTela()).toHaveTextContent('Minhas inscrições'));
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());
    expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RF-04 / CA-5, RNF-10 / CA-7: com a cidade alterada, "Sair" em "Minha conta" leva o foco ao botão "Minha conta" antes de "Sair sem salvar?", e é a ele que "Continuar preenchendo" o devolve', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...CIDADAO, id: 5, perfil: 'ORGANIZACAO' });
    organizacaoService.buscarMinha.mockResolvedValue({
      id: 7,
      nome: 'Coletivo Travessia',
      descricao: 'Oficinas gratuitas de documentação e renda.',
      cidade: 'Recife',
      uf: 'PE',
      link: null,
      status: 'PENDENTE',
      motivoRejeicao: null,
      criadoEm: '2026-12-01T10:00:00',
    });
    const user = userEvent.setup();
    abrir('/minha-organizacao');
    await screen.findByDisplayValue('Coletivo Travessia');
    await user.clear(screen.getByRole('combobox', { name: /^Cidade/ }));
    await user.type(screen.getByRole('combobox', { name: /^Cidade/ }), 'Olinda');

    await sairPeloMenu(user);
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveFocus();
    expect(authService.sair).not.toHaveBeenCalled();
  });
});

// 1ª rodada do portão dos ajustes de interface: o menu não fecha mais no clique do item, e sim quando a página muda. Uma navegação
// barrada por "Sair sem salvar?" mantém o menu aberto, e a janela devolve o foco ao item escolhido, que continua visível.
describe('App, ajustes de interface: item do menu barrado por "Sair sem salvar?" e menu que fecha com a troca de página (RNF-10 / CA-7, CA-17)', () => {
  const conta = () => within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('button', { name: 'Minha conta' });

  async function nomeAlteradoEmMeusDados(user) {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/meus-dados');
    const nome = await screen.findByLabelText(/^Nome/);
    await user.clear(nome);
    await user.type(nome, 'Maria Souza Lima');
  }

  async function escolherMinhasInscricoes(user) {
    await abrirMenu(user, 'Minha conta');
    await user.click(screen.getByRole('link', { name: 'Minhas inscrições' }));
    return screen.findByRole('dialog', { name: 'Sair sem salvar?' });
  }

  it('RNF-10 / CA-7, CA-17: com o Nome alterado, "Minhas inscrições" em "Minha conta" abre "Sair sem salvar?"; "Continuar preenchendo" mantém o menu aberto e devolve o foco ao link "Minhas inscrições"', async () => {
    const user = userEvent.setup();
    await nomeAlteradoEmMeusDados(user);

    const dialogo = await escolherMinhasInscricoes(user);
    await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.pathname).toBe('/meus-dados');
    expect(conta()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toHaveFocus();
    expect(screen.getByLabelText(/^Nome/)).toHaveValue('Maria Souza Lima');
  });

  it('RNF-10 / CA-7, CA-17: com o Nome alterado, Esc em "Sair sem salvar?" aberta por "Minhas inscrições" mantém o menu "Minha conta" aberto e devolve o foco ao link', async () => {
    const user = userEvent.setup();
    await nomeAlteradoEmMeusDados(user);

    await escolherMinhasInscricoes(user);
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.pathname).toBe('/meus-dados');
    expect(conta()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toHaveFocus();
  });

  it('RNF-10 / CA-17: com "Minha conta" aberto, a troca de página pelo histórico (sem clique no menu) fecha o menu', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/ajuda');
    await abrirMenu(user, 'Minha conta');

    navegarPara('/como-funciona');

    await screen.findByRole('heading', { level: 1, name: 'Como funciona' });
    expect(conta()).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: com "Minha conta" aberto, Voltar no navegador fecha o menu', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir('/ajuda');
    navegarPara('/como-funciona');
    await screen.findByRole('heading', { level: 1, name: 'Como funciona' });
    await abrirMenu(user, 'Minha conta');

    act(() => window.history.back());

    await screen.findByRole('heading', { level: 1, name: 'Ajuda' });
    expect(conta()).toHaveAttribute('aria-expanded', 'false');
  });
});

// 1ª rodada do portão dos ajustes de interface: toda navegação por menu move o foco ao título (RNF-10 / CA-4, CA-17),
// também a dos links do rodapé e a da marca no cabeçalho
describe('App, ajustes de interface: rodapé e marca levam o foco ao título (RNF-10 / CA-4, CA-17)', () => {
  const tituloDaTela = () => within(screen.getByRole('main')).getByRole('heading', { level: 1 });

  it.each([
    ['Como funciona', '/ajuda', '/como-funciona', 'Como funciona'],
    ['Ajuda', '/como-funciona', '/ajuda', 'Ajuda'],
  ])('RNF-10 / CA-4, CA-17: escolher "%s" no rodapé leva o foco ao título da tela nova', async (link, origem, destino, titulo) => {
    const user = userEvent.setup();
    abrir(origem);
    await within(screen.getByRole('navigation', { name: 'Principal' })).findByRole('link', { name: 'Entrar' });

    await user.click(within(screen.getByRole('contentinfo')).getByRole('link', { name: link }));

    await waitFor(() => expect(window.location.pathname).toBe(destino));
    await waitFor(() => expect(tituloDaTela()).toHaveTextContent(titulo));
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());
  });

  it('RNF-10 / CA-4, CA-17: a marca no cabeçalho leva à página inicial com o foco no título', async () => {
    const user = userEvent.setup();
    abrir('/ajuda');
    await within(screen.getByRole('navigation', { name: 'Principal' })).findByRole('link', { name: 'Entrar' });

    await user.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Tsugira' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => expect(tituloDaTela()).toHaveTextContent('Oportunidades gratuitas para recomeçar'));
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());
  });
});

// Ajustes de interface, item 15 (pedido do usuário, 2026-12-05): as abas "Tipo de conta" no topo do cartão de "Criar conta"
// trocam entre as rotas reais /cadastro e /cadastro/organizacao, passando por "Sair sem salvar?" quando há algo digitado.
describe('App, ajustes de interface: abas do tipo de conta entre os dois cadastros (RF-03 / CA-7, RNF-10 / CA-7, CA-17)', () => {
  const abas = () => within(screen.getByRole('main')).getByRole('navigation', { name: 'Tipo de conta' });
  const aba = (nome) => within(abas()).getByRole('link', { name: new RegExp(`^${nome}`) });

  it('RF-03 / CA-7, RNF-10 / CA-18: sem nada digitado, "Para uma organização" abre o cadastro de organização e "Para mim" volta ao de cidadão, sem "Sair sem salvar?"', async () => {
    const user = userEvent.setup();
    abrir('/cadastro');
    await screen.findByRole('heading', { level: 1, name: 'Criar conta' });

    await user.click(aba('Para uma organização'));

    expect(await screen.findByRole('heading', { level: 1, name: 'Cadastrar organização' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/cadastro/organizacao');
    expect(aba('Para uma organização')).toHaveAttribute('aria-current', 'page');
    expect(aba('Para mim')).not.toHaveAttribute('aria-current');

    await user.click(aba('Para mim'));

    expect(await screen.findByRole('heading', { level: 1, name: 'Criar conta' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/cadastro');
    expect(aba('Para mim')).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-7: com o nome digitado em /cadastro, "Para uma organização" abre "Sair sem salvar?"; "Continuar preenchendo" fica no cadastro e "Sair sem salvar" vai ao de organização', async () => {
    const user = userEvent.setup();
    abrir('/cadastro');
    await user.type(await screen.findByLabelText(/^Nome completo/), 'Maria Souza');

    await user.click(aba('Para uma organização'));
    await user.click(within(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.pathname).toBe('/cadastro');
    expect(screen.getByLabelText(/^Nome completo/)).toHaveValue('Maria Souza');

    await user.click(aba('Para uma organização'));
    await user.click(within(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).getByRole('button', { name: 'Sair sem salvar' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Cadastrar organização' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/cadastro/organizacao');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });
});

// Busca ampliada (UC-12, diagrama 2; RNF-08 / CA-5, revisto em 2026-12-05, item 4 de cenarios/busca-ampliada.md): o Layout chama
// indicadorService.consultar() ao montar e, enquanto não tiver uma resposta, a cada mudança de rota. Com demonstracao verdadeiro, a linha de
// site de teste aparece no rodapé de toda tela e, nos dois cadastros, logo depois do aviso de privacidade. A faixa fixa do topo saiu (CA-4).
describe('App, busca ampliada: linha de site de teste (RNF-08 / CA-4, CA-5; RS-56)', () => {
  const LINHA = 'Site de teste: as oportunidades são exemplos e as contas podem ser apagadas. Não use seus dados verdadeiros.';
  const FAIXA_ANTIGA = 'Site de demonstração: as oportunidades são fictícias.';
  const PAGINA_VAZIA = { conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 };
  const indicadores = (demonstracao) => ({ porCategoria: [], porPublicoPrioritario: [], demonstracao });
  const rodape = () => screen.getByRole('contentinfo');
  const segue = (antes, depois) => Boolean(antes.compareDocumentPosition(depois) & Node.DOCUMENT_POSITION_FOLLOWING);
  // a linha não é região viva nem recebe foco (RNF-08 / CA-5)
  const semRegiaoVivaNemFoco = (linha) => {
    expect(linha.closest('[role="status"], [role="alert"], [aria-live]')).toBeNull();
    expect(linha.closest('[tabindex]')).toBeNull();
    expect(linha.closest('button')).toBeNull();
    expect(linha.contains(document.activeElement)).toBe(false);
  };
  let consultar;

  beforeEach(() => {
    consultar = vi.spyOn(indicadorService, 'consultar');
    categoriaService.listar.mockResolvedValue([{ id: 4, nome: 'Inclusão digital' }]);
    oportunidadeService.buscar.mockResolvedValue(PAGINA_VAZIA);
  });
  afterEach(() => consultar.mockRestore());

  it.each(['/', '/oportunidades', '/entrar'])('RNF-08 / CA-5, RS-56: com demonstracao verdadeiro, %s mostra a linha só no rodapé, sem botão de fechar, sem foco e sem região viva', async (caminho) => {
    consultar.mockResolvedValue(indicadores(true));
    abrir(caminho);

    const linha = await within(rodape()).findByText(LINHA);
    expect(screen.getAllByText(LINHA)).toHaveLength(1);
    semRegiaoVivaNemFoco(linha);
    expect(within(rodape()).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /fechar/i })).not.toBeInTheDocument();
    expect(consultar).toHaveBeenCalledOnce();
  });

  it.each(['/', '/oportunidades', '/entrar', '/cadastro'])('RNF-08 / CA-4: com demonstracao verdadeiro, %s não mostra mais a faixa fixa do topo', async (caminho) => {
    consultar.mockResolvedValue(indicadores(true));
    abrir(caminho);

    await within(rodape()).findByText(LINHA);
    expect(screen.queryByText(FAIXA_ANTIGA)).not.toBeInTheDocument();
    // nada entre o cabeçalho e o conteúdo principal: a linha não empurra o topo
    expect(segue(screen.getByRole('main'), screen.getAllByText(LINHA)[0])).toBe(true);
  });

  it.each([
    ['cidadão', '/cadastro', 'Criar conta'],
    ['organização', '/cadastro/organizacao', 'Cadastrar organização'],
  ])('RNF-08 / CA-5, RS-56, RS-31: no cadastro de %s, a linha aparece logo depois do aviso de privacidade, fora do texto dele, e antes do aceite', async (_quem, caminho, titulo) => {
    consultar.mockResolvedValue(indicadores(true));
    abrir(caminho);
    await screen.findByRole('heading', { level: 1, name: titulo });

    await waitFor(() => expect(within(screen.getByRole('main')).getAllByText(LINHA)).toHaveLength(1));
    const linha = within(screen.getByRole('main')).getByText(LINHA);
    const aviso = screen.getByRole('heading', { name: 'Aviso de privacidade' }).parentElement;
    expect(aviso).not.toContainElement(linha);
    expect(segue(aviso, linha)).toBe(true);
    expect(segue(linha, screen.getByRole('checkbox', { name: 'Li o aviso de privacidade e concordo com o uso dos meus dados.' }))).toBe(true);
    semRegiaoVivaNemFoco(linha);
    expect(within(rodape()).getByText(LINHA)).toBeInTheDocument();
  });

  it('RNF-08 / CA-5: a linha continua ao navegar entre as telas, e a consulta não se repete depois da primeira resposta', async () => {
    consultar.mockResolvedValue(indicadores(true));
    abrir('/');
    await within(rodape()).findByText(LINHA);

    navegarPara('/entrar');
    await screen.findByRole('heading', { level: 1, name: 'Entrar' });
    expect(within(rodape()).getByText(LINHA)).toBeInTheDocument();

    navegarPara('/oportunidades');
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalled());
    expect(within(rodape()).getByText(LINHA)).toBeInTheDocument();
    expect(consultar).toHaveBeenCalledOnce();
  });

  it.each(['/', '/cadastro', '/cadastro/organizacao'])('RNF-08 / CA-5: com demonstracao falso, %s não mostra a linha em lugar nenhum', async (caminho) => {
    consultar.mockResolvedValue(indicadores(false));
    abrir(caminho);
    await waitFor(() => expect(consultar).toHaveBeenCalledOnce());
    await screen.findByRole('main');
    await new Promise((r) => setTimeout(r, 50));

    expect(screen.queryByText(LINHA)).not.toBeInTheDocument();
    expect(screen.queryByText(FAIXA_ANTIGA)).not.toBeInTheDocument();
  });

  it('RNF-08 / CA-5: a 1ª chamada falha sem linha nem mensagem; ao navegar, a 2ª responde com true e a linha aparece; navegar mais uma vez não faz uma 3ª', async () => {
    consultar
      .mockRejectedValueOnce(Object.assign(new Error('O serviço não respondeu. Aguarde um minuto e tente de novo.'), { status: 503 }))
      .mockResolvedValueOnce(indicadores(true))
      .mockResolvedValue(indicadores(true));
    abrir('/');
    await waitFor(() => expect(consultar).toHaveBeenCalledOnce());
    await screen.findByRole('main');

    expect(screen.queryByText(LINHA)).not.toBeInTheDocument();
    expect(screen.queryByText(/O serviço não respondeu|Não foi possível|erro inesperado/)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    navegarPara('/entrar');
    await waitFor(() => expect(consultar).toHaveBeenCalledTimes(2));
    expect(await within(rodape()).findByText(LINHA)).toBeInTheDocument();

    navegarPara('/ajuda');
    await screen.findByRole('heading', { level: 1, name: 'Ajuda' });
    expect(screen.getAllByText(LINHA)).toHaveLength(1);
    expect(consultar).toHaveBeenCalledTimes(2);
  });

  // regressão do commit 0ae5877: só rede caída (status 0) ou 5xx repetem a consulta; 4xx é resposta definitiva
  it.each([
    [404, 'Recurso não encontrado.'],
    [400, 'Um ou mais campos estão inválidos.'],
  ])('RNF-08 / CA-5: a 1ª chamada falha com %i: nenhuma linha, e ao navegar a consulta não se repete', async (status, mensagem) => {
    consultar.mockRejectedValueOnce(erroApi(status, mensagem)).mockResolvedValue(indicadores(true));
    abrir('/');
    await waitFor(() => expect(consultar).toHaveBeenCalledOnce());
    await screen.findByRole('main');

    navegarPara('/entrar');
    await screen.findByRole('heading', { level: 1, name: 'Entrar' });
    navegarPara('/ajuda');
    await screen.findByRole('heading', { level: 1, name: 'Ajuda' });

    expect(consultar).toHaveBeenCalledOnce();
    expect(screen.queryByText(LINHA)).not.toBeInTheDocument();
    expect(screen.queryByText(mensagem)).not.toBeInTheDocument();
  });

  it('RNF-08 / CA-5: o Layout só usa o campo demonstracao: a chamada é a do indicadorService, sem parâmetros', async () => {
    consultar.mockResolvedValue(indicadores(true));
    abrir('/entrar');

    await within(rodape()).findByText(LINHA);
    expect(consultar).toHaveBeenCalledWith();
  });
});

// Busca ampliada, item 16 de cenarios/busca-ampliada.md (RF-16 / CA-16): o detalhe aberto pelo título do cartão leva o foco ao h1.
describe('App, busca ampliada: foco no detalhe aberto pela busca (RF-16 / CA-16)', () => {
  const O2 = {
    id: 2,
    titulo: 'Oficina de empreendedorismo para mulheres',
    descricao: 'Como formalizar o seu negócio, com horário flexível.',
    link: null,
    organizacaoNome: 'Coletivo Travessia',
    organizacaoDescricao: 'Oficinas gratuitas de documentação e renda.',
    categoriaId: 5,
    categoriaNome: 'Empreendedorismo',
    publicoPrioritario: 'MULHERES',
    modalidade: 'ONLINE',
    cidade: 'Recife',
    uf: 'PE',
    local: null,
    inicio: '2027-01-05T14:00:00',
    prazo: '2026-12-20',
    vagas: 30,
    aberta: true,
    criadaEm: '2026-12-01T10:00:00',
    editadaEm: null,
    demonstracao: false,
  };

  beforeEach(() => {
    categoriaService.listar.mockResolvedValue([]);
    oportunidadeService.buscar.mockResolvedValue({ conteudo: [O2], pagina: 0, tamanho: 20, totalElementos: 1, totalPaginas: 1 });
    oportunidadeService.detalhar.mockResolvedValue(O2);
  });

  it.each([
    ['visitante', null],
    ['CIDADAO', CIDADAO],
  ])('RF-16 / CA-16, RNF-02: %s abre o detalhe de O2 pelo título do cartão e o foco vai ao título principal', async (_quem, usuario) => {
    if (usuario) usuarioService.buscarEu.mockResolvedValue(usuario);
    const user = userEvent.setup();
    abrir('/oportunidades');

    await user.click(await screen.findByRole('link', { name: O2.titulo }));

    const h1 = await screen.findByRole('heading', { level: 1, name: O2.titulo });
    await waitFor(() => expect(h1).toHaveFocus());
    expect(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('aria-current', 'true');
  });
});

// Etapa acesso-e-ajuda (itens 1 a 5 de cenarios/acesso-e-ajuda.md; trecho comum, seção 5; UC-01, UC-02, UC-03, UC-36 e UC-37):
// com sessão ativa, as quatro telas de acesso ficam na RotaDeVisitante; /nova-senha fica fora dela e tem regra própria
describe('App, acesso com sessão ativa (RF-04 / CA-13, CA-14; RF-01 / CA-23; RF-03 / CA-19; RF-29 / CA-15 a CA-17; RS-43, RS-41)', () => {
  const PAGINA_VAZIA = { conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 };
  const DETALHE = {
    id: 3,
    titulo: 'Curso gratuito de informática básica',
    descricao: 'Aulas de computador para quem nunca usou, com apostila gratuita.',
    link: null,
    organizacaoNome: 'Coletivo Travessia',
    organizacaoDescricao: 'Oficinas gratuitas de documentação e renda.',
    categoriaId: 4,
    categoriaNome: 'Inclusão digital',
    publicoPrioritario: 'GERAL',
    modalidade: 'PRESENCIAL',
    cidade: 'Recife',
    uf: 'PE',
    local: 'Rua da Aurora, 100 — Boa Vista',
    inicio: '2027-01-05T14:00:00',
    prazo: '2026-12-31',
    vagas: 30,
    aberta: true,
    criadaEm: '2026-12-01T10:00:00',
    editadaEm: null,
  };
  // 43 caracteres de Base64 para URL, como o token do RS-42 (fictício)
  const TOKEN = 'k3Jx9Qw2-Lm7Tz5_'.repeat(3).slice(0, 43);
  const CONTA_ABERTA = 'Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta.';
  const MSG_SESSAO_EXPIRADA = 'Sua sessão terminou por inatividade. Entre de novo para continuar.';
  // o botão de envio identifica o formulário de cada tela de acesso
  const FORMULARIO = {
    '/entrar': () => screen.queryByRole('button', { name: 'Entrar' }),
    '/cadastro': () => screen.queryByRole('button', { name: 'Criar conta' }),
    '/cadastro/organizacao': () => screen.queryByRole('button', { name: 'Enviar cadastro' }),
    '/esqueci-minha-senha': () => screen.queryByRole('button', { name: 'Enviar link' }),
  };
  const tituloDaTela = () => within(screen.getByRole('main')).getByRole('heading', { level: 1 });

  function loginAceito() {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
  }

  beforeEach(() => {
    categoriaService.listar.mockResolvedValue([{ id: 4, nome: 'Inclusão digital' }]);
    oportunidadeService.buscar.mockResolvedValue(PAGINA_VAZIA);
    oportunidadeService.detalhar.mockResolvedValue(DETALHE);
  });

  it.each(Object.keys(FORMULARIO))(
    'RF-04 / CA-13, RF-01 / CA-23, RF-03 / CA-19, RF-29 / CA-15, RS-43: com sessão ativa, %s não mostra o formulário e leva à página inicial, com o foco no título',
    async (rota) => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      abrir(rota);
      // RF-04 / CA-14: nem no primeiro desenho, com a sessão ainda desconhecida
      expect(FORMULARIO[rota]()).not.toBeInTheDocument();

      await waitFor(() => expect(window.location.pathname).toBe('/'));
      await waitFor(() => expect(tituloDaTela()).toHaveFocus());
      expect(FORMULARIO[rota]()).not.toBeInTheDocument();
      expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
      expect(authService.entrar).not.toHaveBeenCalled();
    },
  );

  it('RF-04 / CA-13, RF-01 / CA-23, RS-43: com o histórico /ajuda, /cadastro e /oportunidades, o primeiro "Voltar" mostra a página inicial, sem o cadastro, e o segundo, a Ajuda', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    window.history.pushState({}, '', '/ajuda');
    window.history.pushState({}, '', '/cadastro');
    abrir('/oportunidades');
    await screen.findByRole('button', { name: 'Minha conta' });
    const entradas = window.history.length;

    act(() => window.history.back());

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(FORMULARIO['/cadastro']()).not.toBeInTheDocument();
    expect(window.history.length).toBe(entradas);
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());

    act(() => window.history.back());

    await waitFor(() => expect(window.location.pathname).toBe('/ajuda'));
    expect(await screen.findByRole('heading', { level: 1, name: 'Ajuda' })).toBeInTheDocument();
  });

  it('RF-29 / CA-15, RS-43: depois de entrar, voltar a "Esqueci minha senha" aberta com o e-mail no estado não mostra o formulário nem a mensagem do envio e não chama a API', async () => {
    const user = userEvent.setup();
    abrir('/entrar');
    await user.type(await screen.findByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Esqueci minha senha' }));
    await waitFor(() => expect(window.location.pathname).toBe('/esqueci-minha-senha'));
    expect(await screen.findByDisplayValue('maria@exemplo.com')).toBeInTheDocument();
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Voltar para entrar' }));
    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    loginAceito();
    await user.type(await screen.findByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(window.location.pathname).toBe('/'));

    // espera o voltar chegar: a tela de partida e a de chegada têm o mesmo endereço
    const voltou = new Promise((resolver) => window.addEventListener('popstate', resolver, { once: true }));
    act(() => window.history.back());
    await act(() => voltou);

    // a entrada de "Esqueci minha senha" é trocada pela página inicial
    await waitFor(() => expect(window.location.pathname).toBe('/'));
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());
    expect(FORMULARIO['/esqueci-minha-senha']()).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('maria@exemplo.com')).not.toBeInTheDocument();
    expect(screen.queryByText(/você vai receber um link/)).not.toBeInTheDocument();
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
  });

  it('RS-43, RF-06 / CA-7: com state.sessaoExpirada, o desvio não age e o login mostra o aviso de sessão terminada', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/minhas-inscricoes');
    await screen.findByRole('button', { name: 'Minha conta' });
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ status: 401, detail: 'Sessão inválida.' }), { status: 401, headers: { 'Content-Type': 'application/problem+json' } }),
        ),
      ),
    );

    await act(async () => {
      await apiClient.get('/api/inscricoes/minhas').catch(() => {});
    });

    expect(await screen.findByText(MSG_SESSAO_EXPIRADA)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/entrar');
    expect(FORMULARIO['/entrar']()).toBeInTheDocument();
  });

  it('RS-43, RF-04 / CA-8: com o desvio montado, quem entra pelo detalhe volta ao detalhe', async () => {
    const user = userEvent.setup();
    abrir('/oportunidades/3');
    await user.click(await within(await screen.findByRole('main')).findByRole('link', { name: 'Inscrever-se' }));
    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    loginAceito();

    await user.type(await screen.findByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(window.location.pathname).toBe('/oportunidades/3'));
    expect(await within(screen.getByRole('main')).findByRole('heading', { level: 1, name: DETALHE.titulo })).toBeInTheDocument();
  });

  it('RF-29 / CA-16, RS-41: /nova-senha fica fora do desvio: com sessão ativa, a página aparece com o aviso de conta aberta e o token sai do endereço', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir(`/nova-senha#token=${TOKEN}`);

    expect(await screen.findByText(CONTA_ABERTA)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/nova-senha');
    expect(window.location.hash).toBe('');
    expect(within(screen.getByRole('main')).getByRole('heading', { level: 1, name: 'Criar nova senha' })).toBeInTheDocument();
  });

  it('RF-29 / CA-17, RF-04 / CA-5 (exceção): o "Sair" do aviso fica em /nova-senha, com o menu de visitante, "Você saiu da sua conta." e o formulário com o foco no título', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir(`/nova-senha#token=${TOKEN}`);
    await screen.findByText(CONTA_ABERTA);

    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Sair' }));

    expect(await screen.findByLabelText(/^Nova senha/)).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();
    expect(window.location.pathname).toBe('/nova-senha');
    expect(window.location.hash).toBe('');
    expect(await screen.findByText('Você saiu da sua conta.')).toBeInTheDocument();
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Minha conta' })).not.toBeInTheDocument();
    await waitFor(() => expect(within(screen.getByRole('main')).getByRole('heading', { level: 1, name: 'Criar nova senha' })).toHaveFocus());
  });

  it('RF-29 / CA-17, RF-04 / CA-5: o "Sair" do menu em /nova-senha continua indo à página inicial', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    abrir(`/nova-senha#token=${TOKEN}`);
    await screen.findByRole('button', { name: 'Minha conta' });

    // o "Sair" do aviso também está na tela: o do menu é o da navegação
    await abrirMenu(user, 'Minha conta');
    await user.click(within(screen.getByRole('navigation', { name: 'Principal' })).getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(await screen.findByText('Você saiu da sua conta.')).toBeInTheDocument();
  });
});

// Fase 6, item 7 de cenarios/fase-6.md (RF-06 / CA-6, CA-9; RNF-10 / CA-4): as três chegadas ao login e a tela "Sem permissão"
describe('App, Fase 6: foco na chegada ao login e em "Sem permissão" (RF-06 / CA-6, CA-9; RNF-10 / CA-4)', () => {
  const tituloDaTela = () => within(screen.getByRole('main')).getByRole('heading', { level: 1 });

  it('RF-06 / CA-9, RNF-10 / CA-4: desviada de "Minhas inscrições", a chegada ao login põe o foco no h1 "Entrar", e "Entre para ver esta página." vem logo depois dele', async () => {
    abrir('/minhas-inscricoes');

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    const aviso = await screen.findByText('Entre para ver esta página.');
    await waitFor(() => expect(tituloDaTela()).toHaveFocus());
    expect(tituloDaTela()).toHaveTextContent('Entrar');
    expect(tituloDaTela().compareDocumentPosition(aviso) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('RF-06 / CA-9, RF-01 / CA-11: depois do cadastro, a chegada ao login continua com o foco em "Senha", não no h1', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    abrir('/cadastro');

    await user.type(await screen.findByLabelText(/nome/i), 'Maria Souza');
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText(/^Confirmar senha/), 'Tsugira#2026a');
    await user.type(screen.getByLabelText('Dia'), '10');
    await user.type(screen.getByLabelText('Mês'), '5');
    await user.type(screen.getByLabelText('Ano'), '1990');
    await user.click(screen.getByRole('checkbox', { name: 'Li o aviso de privacidade e concordo com o uso dos meus dados.' }));
    await user.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveFocus());
    expect(tituloDaTela()).not.toHaveFocus();
  });

  it('RF-06 / CA-9, CA-7: por sessão expirada, a chegada ao login não põe o foco no h1', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/minhas-inscricoes');
    await screen.findByRole('button', { name: 'Minha conta' });
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          new Response(JSON.stringify({ status: 401, detail: 'Sessão inválida.' }), { status: 401, headers: { 'Content-Type': 'application/problem+json' } }),
        ),
      ),
    );

    await act(async () => {
      await apiClient.get('/api/inscricoes/minhas').catch(() => {});
    });

    await waitFor(() => expect(window.location.pathname).toBe('/entrar'));
    expect(await screen.findByText('Sua sessão terminou por inatividade. Entre de novo para continuar.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText(/^E-mail/)).toHaveFocus());
    expect(tituloDaTela()).not.toHaveFocus();
  });

  it('RF-06 / CA-6, RNF-10 / CA-4, CA-14: CIDADAO que abre uma página de administração vê o h1 "Sem permissão", com o foco, a mensagem logo abaixo e a aba "Sem permissão · Tsugira"', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    abrir('/admin/organizacoes');

    const titulo = await within(await screen.findByRole('main')).findByRole('heading', { level: 1, name: 'Sem permissão' });
    expect(titulo).toHaveAttribute('tabindex', '-1');
    await waitFor(() => expect(titulo).toHaveFocus());
    const mensagem = screen.getByText('Você não tem permissão para acessar esta página.');
    expect(titulo.compareDocumentPosition(mensagem) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await waitFor(() => expect(document.title).toBe('Sem permissão · Tsugira'));
  });
});
