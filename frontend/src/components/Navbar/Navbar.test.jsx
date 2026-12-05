import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import { useEffect } from 'react';
import SessaoProvider, { useSessao } from '../../SessaoProvider';
// o apiClient é o de verdade: o teste da sessão vencida pega a função que o SessaoProvider registra com aoReceber401
import apiClient from '../../services/apiClient';
import Navbar from './Navbar';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const usuario = (perfil) => ({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil });

// a página inicial mostra a mensagem que chega no estado da navegação (UC-04, PR 4)
function PaginaInicial() {
  const { state } = useLocation();
  return <p>Página inicial{state?.mensagem ? `: ${state.mensagem}` : ''}</p>;
}

function renderizar(caminho = '/') {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <SessaoProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<PaginaInicial />} />
          <Route path="*" element={<p>Outra página</p>} />
        </Routes>
      </SessaoProvider>
    </MemoryRouter>,
  );
}

const nomesNoMenu = () =>
  within(screen.getByRole('navigation', { name: 'Principal' }))
    .queryAllByRole('link')
    .map((link) => link.textContent.trim());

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

  it.each([
    ['visitante', null],
    ['CIDADAO', 'CIDADAO'],
    ['ORGANIZACAO', 'ORGANIZACAO'],
    ['ADMIN', 'ADMIN'],
  ])('RNF-10 / CA-1 (fatia 4): %s vê "Buscar oportunidades", que leva a /oportunidades', async (_caso, perfil) => {
    if (perfil) usuarioService.buscarEu.mockResolvedValue({ ...usuario(perfil), dataNascimento: perfil === 'ADMIN' ? null : '1990-05-10' });
    renderizar();

    expect(await screen.findByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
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
    expect(await screen.findByText(/^Página inicial/)).toBeInTheDocument();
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

  it('RNF-10 / CA-1: "Sobre o nome" sai do cabeçalho e fica só no rodapé', async () => {
    renderizar();

    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(within(screen.getByRole('banner')).queryByRole('link', { name: 'Sobre o nome' })).not.toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RF-28 / CA-4, RNF-10 / CA-1: %s vê o slogan no cabeçalho, sem o link "Sobre o nome"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar('/sobre-o-nome');

    await screen.findByRole('button', { name: 'Sair' });
    const cabecalho = screen.getByRole('banner');
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Sobre o nome' })).not.toBeInTheDocument();
  });

  // fatia 4: "Buscar oportunidades" entra no menu de todos, na ordem da tabela do RNF-10 / CA-1
  it('RNF-10 / CA-1: o menu do visitante tem exatamente "Buscar oportunidades", "Entrar" e "Criar conta"', async () => {
    renderizar();

    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(nomesNoMenu()).toEqual(['Buscar oportunidades', 'Entrar', 'Criar conta']);
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro');
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RNF-10 / CA-1: o menu de %s tem "Sair" e nenhum item de visitante nem do rodapé', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    const menu = await screen.findByRole('navigation', { name: 'Principal' });
    expect(await within(menu).findByRole('button', { name: 'Sair' })).toBeInTheDocument();
    for (const item of ['Entrar', 'Criar conta', 'Sobre o nome', 'Ajuda']) {
      expect(within(menu).queryByRole('link', { name: item })).not.toBeInTheDocument();
    }
  });

  it('RNF-10 / CA-1: o botão "Menu" começa recolhido (aria-expanded="false") e abre ao ser acionado', async () => {
    const user = userEvent.setup();
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });

    const menu = screen.getByRole('button', { name: 'Menu' });
    expect(menu).toHaveAttribute('aria-expanded', 'false');

    await user.click(menu);

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('RNF-10 / CA-1: com o menu aberto, Esc o recolhe', async () => {
    const user = userEvent.setup();
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    await user.click(screen.getByRole('button', { name: 'Menu' }));

    await user.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-1: com o menu aberto, escolher um item o recolhe', async () => {
    const user = userEvent.setup();
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    await user.click(screen.getByRole('button', { name: 'Menu' }));

    await user.click(screen.getByRole('link', { name: 'Entrar' }));

    expect(await screen.findByText('Outra página')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  // portão de qualidade do PR 4 (classes.md, Navbar): o menu aberto fecha ao tocar ou clicar fora dele e do botão "Menu"
  async function menuAberto(user) {
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
  }

  it('RNF-10 / CA-1: com o menu aberto, clicar fora dele (no conteúdo da página) o recolhe, sem navegar', async () => {
    const user = userEvent.setup();
    await menuAberto(user);

    await user.click(screen.getByText('Página inicial'));

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Página inicial')).toBeInTheDocument();
  });

  it('RNF-10 / CA-1: com o menu aberto, tocar fora dele (toque na tela do celular) o recolhe', async () => {
    const user = userEvent.setup();
    await menuAberto(user);

    await user.pointer({ keys: '[TouchA]', target: screen.getByText('Página inicial') });

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-1: com o menu aberto, acionar o próprio botão "Menu" o recolhe uma vez só (não conta como toque fora)', async () => {
    const user = userEvent.setup();
    await menuAberto(user);

    await user.click(screen.getByRole('button', { name: 'Menu' }));

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-2: enquanto a sessão não responde, o cabeçalho já mostra a marca e o slogan, sem "Entrar", "Criar conta" nem "Sair"', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    const cabecalho = screen.getByRole('banner');
    expect(within(cabecalho).getByRole('img', { name: 'Tsugira' })).toBeInTheDocument();
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Criar conta' })).not.toBeInTheDocument();
    expect(within(cabecalho).queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: "Sair" leva à página inicial com a mensagem "Você saiu da sua conta." no estado da navegação', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes');

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(await screen.findByText('Página inicial: Você saiu da sua conta.')).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();
  });
});

// RNF-10 / CA-1: os itens que entram na fatia 2
describe('Navbar, fatia 2', () => {
  it('RNF-10 / CA-1: ORGANIZACAO vê "Minha organização", que leva a /minha-organizacao', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('ORGANIZACAO'));
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minha organização' })).toHaveAttribute('href', '/minha-organizacao');
  });

  it('RNF-10 / CA-1: ADMIN vê "Organizações", em "Administração", que leva a /admin/organizacoes', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    expect(await screen.findByText('Administração')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Organizações' })).toHaveAttribute('href', '/admin/organizacoes');
  });

  it.each(['CIDADAO', 'ADMIN'])('RF-06 / CA-6: %s não vê "Minha organização"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Sair' });
    expect(screen.queryByRole('link', { name: 'Minha organização' })).not.toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6: %s não vê "Organizações"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Sair' });
    expect(screen.queryByRole('link', { name: 'Organizações' })).not.toBeInTheDocument();
  });
});

// Fatia 3 (cenários, item 11): "Categorias" entra no menu "Administração", ao lado de "Organizações"
describe('Navbar, fatia 3', () => {
  it('RF-09, RNF-10 / CA-1: ADMIN vê "Categorias", em "Administração" junto de "Organizações", que leva a /admin/categorias', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    const categorias = await screen.findByRole('link', { name: 'Categorias' });
    expect(categorias).toHaveAttribute('href', '/admin/categorias');
    const organizacoes = screen.getByRole('link', { name: 'Organizações' });
    // os dois no mesmo submenu de "Administração"
    expect(categorias.closest('ul')).toBe(organizacoes.closest('ul'));
    expect(categorias.closest('ul').closest('li')).toHaveTextContent('Administração');
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6, RF-09: %s não vê "Categorias"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Sair' });
    expect(screen.queryByRole('link', { name: 'Categorias' })).not.toBeInTheDocument();
  });

  it('RF-09: visitante não vê "Categorias"', async () => {
    renderizar();

    await screen.findByRole('link', { name: 'Entrar' });
    expect(screen.queryByRole('link', { name: 'Categorias' })).not.toBeInTheDocument();
  });
});


// UC-04, fatia 2: o pedido de saída falhou (diagrama 1, ramo da falha, e diagrama 2)
describe('Navbar, saída que falha (RF-04 / CA-12)', () => {
  // cenários da fatia 2: texto novo, aviso fixo que acompanha a pessoa entre as telas
  const MSG_FALHA_AO_SAIR =
    'Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos.';
  const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
  const FALHAS = [
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
    // RNF-10 / CA-16: o apiClient trata os 20 s sem resposta como a falha de rede
    ['sem resposta em 20 s (status 0)', erroApi(0, MSG_REDE)],
  ];

  // mostra o caminho, o estado e o tipo da última navegação (PUSH, REPLACE ou POP)
  function Navegacao() {
    const { pathname, state } = useLocation();
    const tipo = useNavigationType();
    return <pre aria-label="Navegação">{JSON.stringify({ pathname, tipo, state: state ?? null })}</pre>;
  }

  function renderizarLogada() {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    return render(
      <MemoryRouter initialEntries={['/minhas-inscricoes']}>
        <SessaoProvider>
          <Navbar />
          <Navegacao />
          <Routes>
            <Route path="/" element={<PaginaInicial />} />
            <Route path="*" element={<p>Outra página</p>} />
          </Routes>
        </SessaoProvider>
      </MemoryRouter>,
    );
  }

  const navegacao = () => JSON.parse(screen.getByLabelText('Navegação').textContent);

  // promessa segurada à mão: o teste decide quando o pedido termina
  function pedidoPendente() {
    let resolver;
    let rejeitar;
    const promessa = new Promise((res, rej) => {
      resolver = res;
      rejeitar = rej;
    });
    return { promessa, resolver, rejeitar };
  }

  async function sairComFalha(user) {
    renderizarLogada();
    await user.click(await screen.findByRole('button', { name: 'Sair' }));
    const aviso = await screen.findByRole('alert');
    expect(aviso).toHaveTextContent(MSG_FALHA_AO_SAIR);
    return aviso;
  }

  it.each(FALHAS)(
    'RF-04 / CA-12: com a saída rejeitada, Saindo... volta a Sair e aparece Sua conta continua aberta neste computador. com Tentar de novo, com o foco no aviso, e o menu do perfil continua (%s)',
    async (_caso, erro) => {
      authService.sair.mockRejectedValueOnce(erro);
      const user = userEvent.setup();

      const aviso = await sairComFalha(user);

      expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeEnabled();
      await waitFor(() => expect(aviso).toHaveFocus());
      expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
      // "Saindo..." voltou a "Sair", liberado
      expect(screen.getByRole('button', { name: 'Sair' })).toBeEnabled();
      expect(screen.queryByRole('button', { name: 'Saindo...' })).not.toBeInTheDocument();
      // a tela não mudou
      expect(navegacao().pathname).toBe('/minhas-inscricoes');
      expect(screen.queryByText(/Você saiu da sua conta\./)).not.toBeInTheDocument();
      expect(authService.sair).toHaveBeenCalledOnce();
    },
  );

  it('RF-04 / CA-12: Tentar de novo fica desabilitado e com aria-busy até o novo pedido terminar, e o aviso continua se ele falha', async () => {
    const segundo = pedidoPendente();
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockReturnValueOnce(segundo.promessa);
    const user = userEvent.setup();
    await sairComFalha(user);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    const tentar = screen.getByRole('button', { name: 'Tentar de novo' });
    expect(tentar).toBeDisabled();
    expect(tentar).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);
    await user.click(tentar);
    expect(authService.sair).toHaveBeenCalledTimes(2);

    await act(async () => segundo.rejeitar(erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')));

    const aviso = screen.getByRole('alert');
    expect(aviso).toHaveTextContent(MSG_FALHA_AO_SAIR);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeEnabled());
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).not.toHaveAttribute('aria-busy');
    await waitFor(() => expect(aviso).toHaveFocus());
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: Tentar de novo que dá certo tira o aviso e o menu do perfil', async () => {
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    await sairComFalha(user);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    // enquanto o botão mostra Saindo... o aviso ainda está na tela: espera o próprio aviso sair, depois do 204
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Saindo...' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    // diagrama 2 reescrito: a navegação é a do sair() do SessaoProvider, depois do 204, com state.saiu
    expect(navegacao()).toEqual(expect.objectContaining({ pathname: '/', state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true, saiu: true } }));
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: o aviso de erro continua visível depois de abrir outra tela, com Tentar de novo, e a sessão continua', async () => {
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    await sairComFalha(user);
    // a resposta da falha já chegou: o botão voltou de Saindo... a Sair antes de abrir outra tela
    await screen.findByRole('button', { name: 'Sair' });

    await user.click(screen.getByRole('link', { name: 'Minhas inscrições' }));
    await user.click(screen.getByRole('link', { name: 'Tsugira' }));

    expect(await screen.findByText(/^Página inicial/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
    // navegar não chama a API
    expect(authService.sair).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    // enquanto o botão mostra Saindo... o aviso ainda está na tela: espera o próprio aviso sair, depois do 204
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Saindo...' })).not.toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: o aviso de erro sai quando a sessão vence', async () => {
    const registrar = vi.spyOn(apiClient, 'aoReceber401');
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    await sairComFalha(user);

    const funcaoDo401 = registrar.mock.calls.at(-1)?.[0];
    expect(typeof funcaoDo401, 'o SessaoProvider não registrou a função do 401').toBe('function');
    // uma chamada qualquer respondeu 401: a ida forçada ao login esquece o usuário (RF-06 / CA-7)
    await act(async () => funcaoDo401());

    await waitFor(() => expect(navegacao().pathname).toBe('/entrar'));
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    registrar.mockRestore();
  });
});

// UC-04 reescrito (cenários da fatia 2): primeiro o pedido, depois a navegação; com formulário alterado, a pergunta vem antes
describe('Navbar, Sair depois da resposta (RF-04 / CA-5, cenários da fatia 2)', () => {
  function Navegacao() {
    const { pathname, state } = useLocation();
    return <pre aria-label="Navegação">{JSON.stringify({ pathname, state: state ?? null })}</pre>;
  }
  const navegacao = () => JSON.parse(screen.getByLabelText('Navegação').textContent);

  // faz o papel do AvisoDeSaida de um formulário alterado na tela
  function FormularioAlterado() {
    const { marcarFormularioAlterado } = useSessao();
    useEffect(() => {
      marcarFormularioAlterado(true);
    }, [marcarFormularioAlterado]);
    return <p>Formulário com a cidade alterada</p>;
  }

  function renderizarLogada({ comFormularioAlterado = false } = {}) {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    return render(
      <MemoryRouter initialEntries={['/minhas-inscricoes']}>
        <SessaoProvider>
          <Navbar />
          <Navegacao />
          {comFormularioAlterado && <FormularioAlterado />}
          <Routes>
            <Route path="/" element={<PaginaInicial />} />
            <Route path="*" element={<p>Outra página</p>} />
          </Routes>
        </SessaoProvider>
      </MemoryRouter>,
    );
  }

  it('RF-04 / CA-5: ao escolher Sair, o item mostra Saindo..., desabilitado e com aria-busy, e não navega', async () => {
    let confirmar;
    authService.sair.mockReturnValue(new Promise((resolve) => (confirmar = resolve)));
    const user = userEvent.setup();
    renderizarLogada();

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    const saindo = await screen.findByRole('button', { name: 'Saindo...' });
    expect(saindo).toBeDisabled();
    expect(saindo).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    // a tela não muda enquanto o pedido pende
    expect(navegacao()).toEqual({ pathname: '/minhas-inscricoes', state: null });
    expect(screen.getByText('Outra página')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
    await user.click(saindo);
    expect(authService.sair).toHaveBeenCalledOnce();

    await act(async () => confirmar(undefined));

    expect(await screen.findByText('Página inicial: Você saiu da sua conta.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Saindo...' })).not.toBeInTheDocument());
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5, RNF-10 / CA-7: com formulário alterado, Sair abre Sair sem salvar? antes do pedido, e Continuar preenchendo não chama a API', async () => {
    const user = userEvent.setup();
    renderizarLogada({ comFormularioAlterado: true });

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    const dialogo = await screen.findByRole('dialog');
    expect(dialogo).toHaveTextContent(/Sair sem salvar\?\s*O que você preencheu será perdido\./);
    expect(within(dialogo).getByRole('button', { name: 'Sair sem salvar' })).toBeInTheDocument();
    // a pergunta vem antes do pedido
    expect(authService.sair).not.toHaveBeenCalled();

    await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(authService.sair).not.toHaveBeenCalled();
    expect(navegacao()).toEqual({ pathname: '/minhas-inscricoes', state: null });
    expect(screen.getByText('Formulário com a cidade alterada')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
  });
});

// Fatia 6 (RNF-10 / CA-1): "Meus dados" para os três perfis e "Usuários" no menu "Administração"
describe('Navbar, fatia 6', () => {
  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RF-05, RNF-10 / CA-1: %s vê "Meus dados", que leva a /meus-dados', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    const menu = await screen.findByRole('navigation', { name: 'Principal' });
    expect(await within(menu).findByRole('link', { name: 'Meus dados' })).toHaveAttribute('href', '/meus-dados');
  });

  it('RF-05: visitante não vê "Meus dados"', async () => {
    renderizar();

    await screen.findByRole('link', { name: 'Entrar' });
    expect(screen.queryByRole('link', { name: 'Meus dados' })).not.toBeInTheDocument();
  });

  it('RF-25, RNF-10 / CA-1: ADMIN vê "Usuários", em "Administração" junto de "Organizações" e "Categorias", que leva a /admin/usuarios', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    const usuarios = await screen.findByRole('link', { name: 'Usuários' });
    expect(usuarios).toHaveAttribute('href', '/admin/usuarios');
    expect(usuarios.closest('ul')).toBe(screen.getByRole('link', { name: 'Organizações' }).closest('ul'));
    expect(usuarios.closest('ul')).toBe(screen.getByRole('link', { name: 'Categorias' }).closest('ul'));
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6, RF-25 / CA-5: %s não vê "Usuários"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Sair' });
    expect(screen.queryByRole('link', { name: 'Usuários' })).not.toBeInTheDocument();
  });
});
