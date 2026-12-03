import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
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

  it('RNF-10 / CA-1: o menu do visitante tem exatamente "Entrar" e "Criar conta" (os itens do PR 4)', async () => {
    renderizar();

    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(nomesNoMenu()).toEqual(['Entrar', 'Criar conta']);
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


// UC-04, fatia 2: o pedido de saída falhou (diagrama 1, ramo da falha, e diagrama 2)
describe('Navbar, saída que falha (RF-04 / CA-12)', () => {
  const MSG_FALHA_AO_SAIR = 'Não foi possível sair agora. Verifique sua conexão e tente de novo.';
  const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
  const FALHAS = [
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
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
    'RF-04 / CA-12: com a saída rejeitada, mostra Não foi possível sair agora. com Tentar de novo, com o foco no aviso, e mantém o menu do perfil (%s)',
    async (_caso, erro) => {
      authService.sair.mockRejectedValueOnce(erro);
      const user = userEvent.setup();

      const aviso = await sairComFalha(user);

      expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeEnabled();
      await waitFor(() => expect(aviso).toHaveFocus());
      expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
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

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    // diagrama 2: navigate("/", { replace: true, state: { mensagem, focarTitulo: true } }), sem state.saida
    expect(navegacao()).toEqual({ pathname: '/', tipo: 'REPLACE', state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true } });
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: abrir outra tela descarta o aviso de erro e mantém a sessão', async () => {
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    await sairComFalha(user);

    await user.click(screen.getByRole('link', { name: 'Minhas inscrições' }));

    expect(await screen.findByText('Outra página')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();

    // "Sair" pode ser escolhido de novo (diagrama 1)
    await user.click(screen.getByRole('button', { name: 'Sair' }));

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument());
    expect(authService.sair).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RF-04 / CA-12: a falha do pedido de saída que chega depois de a pessoa abrir outra tela não mostra o aviso e mantém a sessão', async () => {
    const primeiro = pedidoPendente();
    authService.sair.mockReturnValueOnce(primeiro.promessa);
    const user = userEvent.setup();
    renderizarLogada();
    await user.click(await screen.findByRole('button', { name: 'Sair' }));
    await waitFor(() => expect(authService.sair).toHaveBeenCalledOnce());

    await user.click(screen.getByRole('link', { name: 'Minhas inscrições' }));
    await screen.findByText('Outra página');
    await act(async () => primeiro.rejeitar(erroApi(0, MSG_REDE)));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.getByText('Outra página')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();
  });
});
