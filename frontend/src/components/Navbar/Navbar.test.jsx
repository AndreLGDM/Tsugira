import { readFileSync } from 'node:fs';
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
import styles from './Navbar.module.css';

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

// ajustes de interface: os itens do perfil e "Sair" ficam no menu suspenso "Minha conta"; os do ADMIN, em "Administração"
// (padrão disclosure, W3C APG). A lista de cada menu é o elemento que o aria-controls do botão aponta.
const principal = () => screen.getByRole('navigation', { name: 'Principal' });
const listaDe = (botao) => document.getElementById(botao.getAttribute('aria-controls'));
async function abrirMenu(user, nome) {
  const botao = await within(principal()).findByRole('button', { name: nome });
  if (botao.getAttribute('aria-expanded') !== 'true') await user.click(botao);
  return listaDe(botao);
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

    const lista = await abrirMenu(userEvent, 'Minha conta');
    expect(within(lista).getByRole('link', { name: 'Minhas inscrições' })).toHaveAttribute('href', '/minhas-inscricoes');
  });

  it('RF-04 / CA-1: ORGANIZACAO vê "Minhas oportunidades"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('ORGANIZACAO'));
    renderizar();

    const lista = await abrirMenu(userEvent, 'Minha conta');
    expect(within(lista).getByRole('link', { name: 'Minhas oportunidades' })).toHaveAttribute('href', '/minhas-oportunidades');
    expect(screen.queryByRole('link', { name: 'Minhas inscrições', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Administração', hidden: true })).not.toBeInTheDocument();
  });

  it.each([
    ['visitante', null],
    ['CIDADAO', 'CIDADAO'],
  ])('RNF-10 / CA-1 (fatia 4): %s vê "Buscar oportunidades", que leva a /oportunidades, fora da página inicial', async (_caso, perfil) => {
    if (perfil) usuarioService.buscarEu.mockResolvedValue({ ...usuario(perfil), dataNascimento: perfil === 'ADMIN' ? null : '1990-05-10' });
    renderizar('/ajuda');

    expect(await screen.findByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });

  it('RF-04 / CA-1: ADMIN vê o botão "Administração" (não é mais link)', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    expect(await within(principal()).findByRole('button', { name: 'Administração' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administração', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas oportunidades', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-06 / CA-6: CIDADAO não vê "Minhas oportunidades" nem "Administração"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar();

    await abrirMenu(userEvent, 'Minha conta');
    expect(screen.queryByRole('link', { name: 'Minhas oportunidades', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Administração', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administração', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: visitante não vê o menu do perfil nem "Sair"', async () => {
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: escolher "Sair" no menu "Minha conta" leva à página inicial sem o menu do perfil', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar('/minhas-inscricoes');

    const lista = await abrirMenu(userEvent, 'Minha conta');
    await userEvent.click(within(lista).getByRole('button', { name: 'Sair' }));

    expect(authService.sair).toHaveBeenCalledOnce();
    expect(await screen.findByText(/^Página inicial/)).toBeInTheDocument();
    // a navegação pode chegar antes de a sessão ser esquecida: espera o menu do perfil sair, sem fixar a ordem dos dois efeitos
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Minhas inscrições', hidden: true })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Sair', hidden: true })).not.toBeInTheDocument();
    });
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

    await screen.findByRole('button', { name: 'Minha conta' });
    const cabecalho = screen.getByRole('banner');
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Sobre o nome' })).not.toBeInTheDocument();
  });

  // fatia 4: "Buscar oportunidades" entra no menu de todos, na ordem da tabela do RNF-10 / CA-1
  it('RNF-10 / CA-1: fora da página inicial, o menu do visitante tem exatamente "Buscar oportunidades", "Entrar" e "Criar conta"', async () => {
    renderizar('/ajuda');

    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(nomesNoMenu()).toEqual(['Buscar oportunidades', 'Entrar', 'Criar conta']);
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro');
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RNF-10 / CA-1: o menu de %s tem "Sair" e nenhum item de visitante nem do rodapé', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    const menu = await screen.findByRole('navigation', { name: 'Principal' });
    const lista = await abrirMenu(userEvent, 'Minha conta');
    expect(within(lista).getByRole('button', { name: 'Sair' })).toBeInTheDocument();
    for (const item of ['Entrar', 'Criar conta', 'Sobre o nome', 'Ajuda']) {
      expect(within(menu).queryByRole('link', { name: item, hidden: true })).not.toBeInTheDocument();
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
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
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
    expect(within(cabecalho).queryByRole('button', { name: 'Sair', hidden: true })).not.toBeInTheDocument();
    expect(within(cabecalho).queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: "Sair" leva à página inicial com a mensagem "Você saiu da sua conta." no estado da navegação', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes');

    await user.click(within(await abrirMenu(user, 'Minha conta')).getByRole('button', { name: 'Sair' }));

    expect(await screen.findByText('Página inicial: Você saiu da sua conta.')).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();
  });
});

// RNF-10 / CA-1: os itens que entram na fatia 2
describe('Navbar, fatia 2', () => {
  it('RNF-10 / CA-1: ORGANIZACAO vê "Minha organização", que leva a /minha-organizacao', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('ORGANIZACAO'));
    renderizar();

    const lista = await abrirMenu(userEvent, 'Minha conta');
    expect(within(lista).getByRole('link', { name: 'Minha organização' })).toHaveAttribute('href', '/minha-organizacao');
  });

  it('RNF-10 / CA-1: ADMIN vê "Organizações", em "Administração", que leva a /admin/organizacoes', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    const lista = await abrirMenu(userEvent, 'Administração');
    expect(within(lista).getByRole('link', { name: 'Organizações' })).toHaveAttribute('href', '/admin/organizacoes');
  });

  it.each(['CIDADAO', 'ADMIN'])('RF-06 / CA-6: %s não vê "Minha organização"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Minha conta' });
    expect(screen.queryByRole('link', { name: 'Minha organização', hidden: true })).not.toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6: %s não vê "Organizações"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Minha conta' });
    expect(screen.queryByRole('link', { name: 'Organizações', hidden: true })).not.toBeInTheDocument();
  });
});

// Fatia 3 (cenários, item 11): "Categorias" entra no menu "Administração", ao lado de "Organizações"
describe('Navbar, fatia 3', () => {
  it('RF-09, RNF-10 / CA-1: ADMIN vê "Categorias", em "Administração" junto de "Organizações", que leva a /admin/categorias', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    const lista = await abrirMenu(userEvent, 'Administração');
    const categorias = within(lista).getByRole('link', { name: 'Categorias' });
    expect(categorias).toHaveAttribute('href', '/admin/categorias');
    // os dois na mesma lista do menu "Administração"
    expect(within(lista).getByRole('link', { name: 'Organizações' })).toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6, RF-09: %s não vê "Categorias"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Minha conta' });
    expect(screen.queryByRole('link', { name: 'Categorias', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-09: visitante não vê "Categorias"', async () => {
    renderizar();

    await screen.findByRole('link', { name: 'Entrar' });
    expect(screen.queryByRole('link', { name: 'Categorias', hidden: true })).not.toBeInTheDocument();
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
    await user.click(within(await abrirMenu(user, 'Minha conta')).getByRole('button', { name: 'Sair' }));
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
      // ajustes de interface: a falha fecha o menu "Minha conta", para o aviso no cabeçalho aparecer
      expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveAttribute('aria-expanded', 'false');
      // "Saindo..." voltou a "Sair", liberado
      const lista = await abrirMenu(user, 'Minha conta');
      expect(within(lista).getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
      expect(within(lista).getByRole('button', { name: 'Sair' })).toBeEnabled();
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
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(tentar).toHaveAttribute('aria-disabled', 'true');
    expect(tentar).not.toHaveAttribute('disabled');
    expect(tentar).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);
    await user.click(tentar);
    expect(authService.sair).toHaveBeenCalledTimes(2);

    await act(async () => segundo.rejeitar(erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')));

    const aviso = screen.getByRole('alert');
    expect(aviso).toHaveTextContent(MSG_FALHA_AO_SAIR);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tentar de novo' })).not.toHaveAttribute('aria-disabled', 'true'));
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).not.toHaveAttribute('aria-busy');
    await waitFor(() => expect(aviso).toHaveFocus());
    expect(screen.getByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: Tentar de novo que dá certo tira o aviso e o menu do perfil', async () => {
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    await sairComFalha(user);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    // enquanto o botão mostra Saindo... o aviso ainda está na tela: espera o próprio aviso sair, depois do 204
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Saindo...', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições', hidden: true })).not.toBeInTheDocument();
    // diagrama 2 reescrito: a navegação é a do sair() do SessaoProvider, depois do 204, com state.saiu
    expect(navegacao()).toEqual(expect.objectContaining({ pathname: '/', state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true, saiu: true } }));
    expect(authService.sair).toHaveBeenCalledTimes(2);
  });

  it('RF-04 / CA-12: o aviso de erro continua visível depois de abrir outra tela, com Tentar de novo, e a sessão continua', async () => {
    authService.sair.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    await sairComFalha(user);
    // a resposta da falha já chegou: o menu "Minha conta" fechou antes de abrir outra tela
    await waitFor(() => expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveAttribute('aria-expanded', 'false'));

    await user.click(within(await abrirMenu(user, 'Minha conta')).getByRole('link', { name: 'Minhas inscrições' }));
    await user.click(screen.getByRole('link', { name: 'Tsugira' }));

    expect(await screen.findByText(/^Página inicial/)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(MSG_FALHA_AO_SAIR);
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeEnabled();
    expect(within(await abrirMenu(user, 'Minha conta')).getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
    // navegar não chama a API
    expect(authService.sair).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    // enquanto o botão mostra Saindo... o aviso ainda está na tela: espera o próprio aviso sair, depois do 204
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Saindo...', hidden: true })).not.toBeInTheDocument();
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
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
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

  it('RF-04 / CA-5, RNF-10 / CA-16: ao escolher Sair, o menu "Minha conta" continua aberto e o item mostra Saindo..., desabilitado e com aria-busy, e não navega', async () => {
    let confirmar;
    authService.sair.mockReturnValue(new Promise((resolve) => (confirmar = resolve)));
    const user = userEvent.setup();
    renderizarLogada();
    const lista = await abrirMenu(user, 'Minha conta');

    await user.click(within(lista).getByRole('button', { name: 'Sair' }));

    expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveAttribute('aria-expanded', 'true');
    const saindo = await within(lista).findByRole('button', { name: 'Saindo...' });
    expect(saindo).toBeDisabled();
    expect(saindo).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    // a tela não muda enquanto o pedido pende
    expect(navegacao()).toEqual({ pathname: '/minhas-inscricoes', state: null });
    expect(screen.getByText('Outra página')).toBeInTheDocument();
    expect(within(lista).getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
    await user.click(saindo);
    expect(authService.sair).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveAttribute('aria-expanded', 'true');

    await act(async () => confirmar(undefined));

    expect(await screen.findByText('Página inicial: Você saiu da sua conta.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Saindo...', hidden: true })).not.toBeInTheDocument());
    expect(screen.queryByRole('link', { name: 'Minhas inscrições', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5, RNF-10 / CA-7: com formulário alterado, Sair abre Sair sem salvar? antes do pedido, Continuar preenchendo não chama a API e o foco volta ao botão "Minha conta"', async () => {
    const user = userEvent.setup();
    renderizarLogada({ comFormularioAlterado: true });

    await user.click(within(await abrirMenu(user, 'Minha conta')).getByRole('button', { name: 'Sair' }));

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
    // ajustes de interface: o foco foi ao botão "Minha conta" antes da janela abrir, e é a ele que a janela o devolve
    expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveFocus();
    expect(within(await abrirMenu(user, 'Minha conta')).getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
  });
});

// Fatia 6 (RNF-10 / CA-1): "Meus dados" para os três perfis e "Usuários" no menu "Administração"
describe('Navbar, fatia 6', () => {
  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RF-05, RNF-10 / CA-1: %s vê "Meus dados", que leva a /meus-dados', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    const lista = await abrirMenu(userEvent, 'Minha conta');
    expect(within(lista).getByRole('link', { name: 'Meus dados' })).toHaveAttribute('href', '/meus-dados');
  });

  it('RF-05: visitante não vê "Meus dados"', async () => {
    renderizar();

    await screen.findByRole('link', { name: 'Entrar' });
    expect(screen.queryByRole('link', { name: 'Meus dados', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-25, RNF-10 / CA-1: ADMIN vê "Usuários", em "Administração" junto de "Organizações" e "Categorias", que leva a /admin/usuarios', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    const lista = await abrirMenu(userEvent, 'Administração');
    expect(within(lista).getByRole('link', { name: 'Usuários' })).toHaveAttribute('href', '/admin/usuarios');
    expect(within(lista).getByRole('link', { name: 'Organizações' })).toBeInTheDocument();
    expect(within(lista).getByRole('link', { name: 'Categorias' })).toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6, RF-25 / CA-5: %s não vê "Usuários"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Minha conta' });
    expect(screen.queryByRole('link', { name: 'Usuários', hidden: true })).not.toBeInTheDocument();
  });
});

// Ajustes de interface (antes da publicação de teste): "Buscar oportunidades" sai do menu na página inicial e os itens do perfil
// vão para menus suspensos no padrão disclosure (W3C APG): "Minha conta" para os três perfis e "Administração" só para o ADMIN.
// A abertura dos grupos abaixo de 768 px é de CSS: o jsdom não aplica media query (conferida no navegador).
describe('Navbar, ajustes de interface: menus suspensos (RNF-10 / CA-17)', () => {
  const ADMIN = { ...usuario('ADMIN'), dataNascimento: null };
  const ITENS_DA_CONTA = [
    ['CIDADAO', usuario('CIDADAO'), [['Minhas inscrições', '/minhas-inscricoes'], ['Meus dados', '/meus-dados']]],
    [
      'ORGANIZACAO',
      usuario('ORGANIZACAO'),
      [['Minha organização', '/minha-organizacao'], ['Minhas oportunidades', '/minhas-oportunidades'], ['Meus dados', '/meus-dados']],
    ],
    ['ADMIN', ADMIN, [['Meus dados', '/meus-dados']]],
  ];

  function Navegacao() {
    const { pathname, state } = useLocation();
    return <pre aria-label="Navegação">{JSON.stringify({ pathname, state: state ?? null })}</pre>;
  }
  const navegacao = () => JSON.parse(screen.getByLabelText('Navegação').textContent);

  // um controle da página, fora do <nav>, para onde o foco pode sair
  function renderizarCom(caminho, quem) {
    if (quem) usuarioService.buscarEu.mockResolvedValue(quem);
    return render(
      <MemoryRouter initialEntries={[caminho]}>
        <SessaoProvider>
          <Navbar />
          <Navegacao />
          <Routes>
            <Route path="/" element={<PaginaInicial />} />
            <Route path="*" element={<button type="button">Botão da página</button>} />
          </Routes>
        </SessaoProvider>
      </MemoryRouter>,
    );
  }

  const botao = (nome) => within(principal()).getByRole('button', { name: nome });
  const segue = (antes, depois) => Boolean(antes.compareDocumentPosition(depois) & Node.DOCUMENT_POSITION_FOLLOWING);

  it.each([
    ['visitante', null],
    ['CIDADAO', usuario('CIDADAO')],
    ['ADMIN', ADMIN],
  ])('RNF-10 / CA-17: na página inicial, %s não vê "Buscar oportunidades" no menu Principal (nem no topo nem no ☰)', async (_caso, quem) => {
    renderizarCom('/', quem);

    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });
    expect(within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-17: na página inicial, o menu do visitante tem exatamente "Entrar" e "Criar conta"', async () => {
    renderizarCom('/');

    await within(principal()).findByRole('link', { name: 'Entrar' });
    expect(nomesNoMenu()).toEqual(['Entrar', 'Criar conta']);
  });

  // decisão do usuário (2026-12-05): "Buscar oportunidades" é só de visitante e CIDADAO; ADMIN e ORGANIZACAO não o veem em rota nenhuma
  it('RNF-10 / CA-17: fora da página inicial, a ordem no topo do ADMIN é "Administração", "Minha conta", sem "Buscar oportunidades"', async () => {
    renderizarCom('/ajuda', ADMIN);

    const conta = await within(principal()).findByRole('button', { name: 'Minha conta' });
    const administracao = botao('Administração');
    expect(segue(administracao, conta)).toBe(true);
    expect(within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
  });

  it.each([
    ['ADMIN', ADMIN],
    ['ORGANIZACAO', usuario('ORGANIZACAO')],
  ])('RNF-10 / CA-17: fora da página inicial, %s não tem "Buscar oportunidades" no menu Principal (nem no topo nem no ☰)', async (_caso, quem) => {
    renderizarCom('/ajuda', quem);

    await within(principal()).findByRole('button', { name: 'Minha conta' });
    expect(within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
  });

  it.each([
    ['visitante', null],
    ['CIDADAO', usuario('CIDADAO')],
  ])('RNF-10 / CA-17: fora da página inicial, %s tem "Buscar oportunidades" no menu Principal, levando a /oportunidades', async (_caso, quem) => {
    renderizarCom('/ajuda', quem);

    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });
    expect(within(principal()).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });

  // pedido do usuário (2026-12-05, busca por texto): na própria busca, o link não aparece; o "fundo preenchido" é aparência (CSS Module, que o
  // jsdom não calcula), conferida no teste no navegador
  it.each([
    ['visitante', null],
    ['CIDADAO', usuario('CIDADAO')],
  ])('RNF-10 / CA-17: em /oportunidades, %s não tem "Buscar oportunidades" no topo nem no botão "Menu"', async (_caso, quem) => {
    const user = userEvent.setup();
    renderizarCom('/oportunidades', quem);
    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });

    expect(within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
    await user.click(botao('Menu'));
    expect(botao('Menu')).toHaveAttribute('aria-expanded', 'true');
    expect(within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
  });

  // só a própria busca: o detalhe de uma oportunidade, que começa com /oportunidades/, continua com o link
  it.each([
    ['visitante', null],
    ['CIDADAO', usuario('CIDADAO')],
  ])('RNF-10 / CA-17: no detalhe /oportunidades/3, %s continua com "Buscar oportunidades"', async (_caso, quem) => {
    renderizarCom('/oportunidades/3', quem);

    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });
    expect(within(principal()).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });

  // busca ampliada, item 16 de cenarios/busca-ampliada.md: o detalhe faz parte da busca sem ser a página dela
  it.each([
    ['visitante', null],
    ['CIDADAO', usuario('CIDADAO')],
  ])('RF-16 / CA-16: no detalhe /oportunidades/3, o "Buscar oportunidades" de %s tem aria-current="true", e não "page"', async (_caso, quem) => {
    renderizarCom('/oportunidades/3', quem);

    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });
    expect(within(principal()).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('aria-current', 'true');
  });

  // /gate da busca ampliada, rodada 1: em /oportunidades/ (barra no fim, a mesma página da busca) o link aparecia com aria-current="true".
  // Aparecer ou não segue a regra de RNF-10 / CA-17; aqui só se exige que, se aparecer, não diga que a pessoa está no detalhe.
  it.each([
    ['visitante', '/oportunidades', null],
    ['visitante', '/oportunidades/', null],
    ['CIDADAO', '/oportunidades', usuario('CIDADAO')],
    ['CIDADAO', '/oportunidades/', usuario('CIDADAO')],
  ])('RF-16 / CA-16: na própria busca, %s em %s não tem "Buscar oportunidades" com aria-current', async (_caso, caminho, quem) => {
    renderizarCom(caminho, quem);

    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });
    const link = within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true });
    expect(link?.getAttribute('aria-current') ?? null).toBeNull();
  });

  it.each(['/ajuda', '/minhas-inscricoes'])('RF-16 / CA-16: fora do detalhe (%s), o "Buscar oportunidades" não tem aria-current', async (caminho) => {
    renderizarCom(caminho, usuario('CIDADAO'));

    await within(principal()).findByRole('button', { name: 'Minha conta' });
    expect(within(principal()).getByRole('link', { name: 'Buscar oportunidades' })).not.toHaveAttribute('aria-current');
  });

  // pedido do usuário (2026-12-05): nas telas de acesso o cabeçalho não oferece a busca; a marca continua levando à página inicial
  it.each([
    ['Entrar', '/entrar'],
    ['Criar conta', '/cadastro'],
    ['cadastro de organização', '/cadastro/organizacao'],
    ['Esqueci minha senha', '/esqueci-minha-senha'],
    ['Criar nova senha', '/nova-senha'],
  ])('RNF-10 / CA-17: na tela %s (%s), o visitante não vê "Buscar oportunidades" no menu Principal, vê "Entrar" e "Criar conta", e a marca leva a "/"', async (_tela, caminho) => {
    renderizarCom(caminho);

    await within(principal()).findByRole('link', { name: 'Entrar' });
    expect(within(principal()).queryByRole('link', { name: 'Buscar oportunidades', hidden: true })).not.toBeInTheDocument();
    expect(nomesNoMenu()).toEqual(['Entrar', 'Criar conta']);
    expect(within(principal()).getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(within(principal()).getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro');
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Tsugira' })).toHaveAttribute('href', '/');
  });

  // etapa acesso-e-ajuda (pedido 1 e item 14): o link perde a lupa e fica só com o texto, com a forma dos outros itens do topo (a borda e o alvo
  // de 44 px são CSS, conferidos no navegador); onde ele aparece continua igual
  it.each([
    ['visitante', null],
    ['CIDADAO', usuario('CIDADAO')],
  ])('RNF-10 / CA-17: em /como-funciona, o "Buscar oportunidades" de %s tem só o texto, sem svg nem img dentro do link', async (_caso, quem) => {
    renderizarCom('/como-funciona', quem);

    await within(principal()).findByRole(quem ? 'button' : 'link', { name: quem ? 'Minha conta' : 'Entrar' });
    const buscar = within(principal()).getByRole('link', { name: 'Buscar oportunidades' });
    expect(buscar).toHaveAttribute('href', '/oportunidades');
    expect(buscar.querySelector('svg, img')).toBeNull();
    expect(buscar.textContent.trim()).toBe('Buscar oportunidades');
  });

  it('RNF-10 / CA-17: fora da página inicial, a ordem no topo do CIDADAO é "Buscar oportunidades", "Minha conta"', async () => {
    renderizarCom('/ajuda', usuario('CIDADAO'));

    const conta = await within(principal()).findByRole('button', { name: 'Minha conta' });
    const buscar = within(principal()).getByRole('link', { name: 'Buscar oportunidades' });
    expect(segue(buscar, conta)).toBe(true);
    expect(within(principal()).getAllByRole('link')[0]).toBe(buscar);
  });

  it.each(ITENS_DA_CONTA)(
    'RNF-10 / CA-17, RF-04 / CA-1: %s vê o botão "Minha conta" recolhido, com aria-controls na lista dos seus itens e "Sair" por último',
    async (_perfil, quem, itens) => {
      const user = userEvent.setup();
      renderizarCom('/ajuda', quem);

      // nome acessível exato: a seta fica num span com aria-hidden
      const conta = await within(principal()).findByRole('button', { name: 'Minha conta' });
      expect(conta).toHaveAttribute('aria-expanded', 'false');
      expect(conta).toHaveAttribute('aria-controls');
      expect(listaDe(conta), 'aria-controls não aponta para um elemento da página').not.toBeNull();

      const lista = await abrirMenu(user, 'Minha conta');

      expect(conta).toHaveAttribute('aria-expanded', 'true');
      const links = within(lista).getAllByRole('link');
      expect(links.map((link) => link.textContent.trim())).toEqual(itens.map(([texto]) => texto));
      itens.forEach(([texto, to]) => expect(within(lista).getByRole('link', { name: texto })).toHaveAttribute('href', to));
      const sair = within(lista).getByRole('button', { name: 'Sair' });
      expect(segue(links.at(-1), sair)).toBe(true);
      // "Buscar oportunidades" não entra no menu suspenso
      expect(within(lista).queryByRole('link', { name: 'Buscar oportunidades' })).not.toBeInTheDocument();
    },
  );

  it('RNF-10 / CA-17, RF-04 / CA-1: ADMIN vê o botão "Administração" recolhido, com aria-controls na lista de "Organizações", "Categorias" e "Usuários"', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', ADMIN);

    const administracao = await within(principal()).findByRole('button', { name: 'Administração' });
    expect(administracao).toHaveAttribute('aria-expanded', 'false');
    expect(listaDe(administracao), 'aria-controls não aponta para um elemento da página').not.toBeNull();

    const lista = await abrirMenu(user, 'Administração');

    expect(administracao).toHaveAttribute('aria-expanded', 'true');
    expect(within(lista).getAllByRole('link').map((link) => link.textContent.trim())).toEqual(['Organizações', 'Categorias', 'Usuários']);
    expect(within(lista).getByRole('link', { name: 'Organizações' })).toHaveAttribute('href', '/admin/organizacoes');
    expect(within(lista).getByRole('link', { name: 'Categorias' })).toHaveAttribute('href', '/admin/categorias');
    expect(within(lista).getByRole('link', { name: 'Usuários' })).toHaveAttribute('href', '/admin/usuarios');
    // "Meus dados" e "Sair" ficam em "Minha conta"
    expect(within(lista).queryByRole('link', { name: 'Meus dados' })).not.toBeInTheDocument();
    expect(within(lista).queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it.each([
    ['CIDADAO', usuario('CIDADAO')],
    ['ORGANIZACAO', usuario('ORGANIZACAO')],
  ])('RF-06 / CA-6, RNF-10 / CA-17: %s não vê o botão "Administração" nem os links dele', async (_perfil, quem) => {
    renderizarCom('/ajuda', quem);

    await within(principal()).findByRole('button', { name: 'Minha conta' });
    expect(screen.queryByRole('button', { name: 'Administração', hidden: true })).not.toBeInTheDocument();
    for (const item of ['Administração', 'Organizações', 'Categorias', 'Usuários']) {
      expect(screen.queryByRole('link', { name: item, hidden: true })).not.toBeInTheDocument();
    }
  });

  it('RNF-10 / CA-17: visitante não vê os botões "Minha conta" nem "Administração"', async () => {
    renderizarCom('/ajuda');

    await within(principal()).findByRole('link', { name: 'Entrar' });
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Administração', hidden: true })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-17: clicar em "Minha conta" abre o menu e clicar de novo o fecha', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    const conta = await within(principal()).findByRole('button', { name: 'Minha conta' });

    await user.click(conta);
    expect(conta).toHaveAttribute('aria-expanded', 'true');

    await user.click(conta);
    expect(conta).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: Enter e Espaço no botão "Minha conta" abrem e fecham o menu', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    const conta = await within(principal()).findByRole('button', { name: 'Minha conta' });
    act(() => conta.focus());

    await user.keyboard('{Enter}');
    expect(conta).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(conta).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: só um menu fica aberto por vez: abrir "Administração" fecha "Minha conta" e vice-versa', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', ADMIN);
    const conta = await within(principal()).findByRole('button', { name: 'Minha conta' });
    const administracao = botao('Administração');

    await user.click(conta);
    await user.click(administracao);

    expect(administracao).toHaveAttribute('aria-expanded', 'true');
    expect(conta).toHaveAttribute('aria-expanded', 'false');

    await user.click(conta);

    expect(conta).toHaveAttribute('aria-expanded', 'true');
    expect(administracao).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: Esc fecha o menu aberto e devolve o foco ao botão dele, mesmo com o foco num item', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', ADMIN);
    const lista = await abrirMenu(user, 'Administração');
    act(() => within(lista).getByRole('link', { name: 'Categorias' }).focus());

    await user.keyboard('{Escape}');

    expect(botao('Administração')).toHaveAttribute('aria-expanded', 'false');
    expect(botao('Administração')).toHaveFocus();
  });

  it('RNF-10 / CA-17: clicar fora do menu (no conteúdo da página) fecha "Minha conta", sem navegar', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    await abrirMenu(user, 'Minha conta');

    await user.click(screen.getByLabelText('Navegação'));

    expect(botao('Minha conta')).toHaveAttribute('aria-expanded', 'false');
    expect(navegacao().pathname).toBe('/ajuda');
  });

  it('RNF-10 / CA-17: tocar fora do menu (toque na tela do celular) fecha "Administração"', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', ADMIN);
    await abrirMenu(user, 'Administração');

    await user.pointer({ keys: '[TouchA]', target: screen.getByLabelText('Navegação') });

    expect(botao('Administração')).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: o foco andando dentro do menu (do botão para os itens) não o fecha', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    const lista = await abrirMenu(user, 'Minha conta');

    act(() => within(lista).getByRole('link', { name: 'Minhas inscrições' }).focus());
    await user.tab();

    expect(botao('Minha conta')).toHaveAttribute('aria-expanded', 'true');
  });

  it('RNF-10 / CA-17: o foco saindo do menu pelo Tab (para um controle da página) o fecha, sem mover o foco', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    const lista = await abrirMenu(user, 'Minha conta');
    act(() => within(lista).getByRole('button', { name: 'Sair' }).focus());

    await user.tab();

    const daPagina = screen.getByRole('button', { name: 'Botão da página' });
    expect(daPagina).toHaveFocus();
    expect(botao('Minha conta')).toHaveAttribute('aria-expanded', 'false');
  });

  it.each([
    ['CIDADAO', 'Minha conta', usuario('CIDADAO'), 'Meus dados', '/meus-dados'],
    ['ORGANIZACAO', 'Minha conta', usuario('ORGANIZACAO'), 'Minhas oportunidades', '/minhas-oportunidades'],
    ['ADMIN', 'Administração', ADMIN, 'Categorias', '/admin/categorias'],
  ])('RNF-10 / CA-17, RNF-10 / CA-4: %s escolhe um item de "%s": o menu fecha e a navegação leva state.focarTitulo', async (_perfil, menu, quem, item, destino) => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', quem);
    const lista = await abrirMenu(user, menu);

    await user.click(within(lista).getByRole('link', { name: item }));

    await waitFor(() => expect(navegacao().pathname).toBe(destino));
    expect(navegacao().state).toEqual(expect.objectContaining({ focarTitulo: true }));
    expect(botao(menu)).toHaveAttribute('aria-expanded', 'false');
  });

  it.each([
    ['CIDADAO', 'Minha conta', usuario('CIDADAO'), '/minhas-inscricoes', 'Minhas inscrições', 'Meus dados'],
    ['ADMIN', 'Administração', ADMIN, '/admin/categorias', 'Categorias', 'Usuários'],
  ])('RNF-10 / CA-17: para %s, o item da página atual em "%s" mantém aria-current="page"', async (_perfil, menu, quem, caminho, atual, outro) => {
    const user = userEvent.setup();
    renderizarCom(caminho, quem);

    const lista = await abrirMenu(user, menu);

    expect(within(lista).getByRole('link', { name: atual })).toHaveAttribute('aria-current', 'page');
    expect(within(lista).getByRole('link', { name: outro })).not.toHaveAttribute('aria-current');
  });

  it('RNF-10 / CA-17: o botão do celular tem nome acessível exato "Menu", começa recolhido e abre', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    await within(principal()).findByRole('button', { name: 'Minha conta' });

    const menu = botao('Menu');
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    await user.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
  });

  it('RNF-10 / CA-17: abrir o ☰ com "Minha conta" aberto deixa um estado só: o ☰ aberto e "Minha conta" recolhido', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    await abrirMenu(user, 'Minha conta');

    await user.click(botao('Menu'));

    expect(botao('Menu')).toHaveAttribute('aria-expanded', 'true');
    expect(botao('Minha conta')).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: com o ☰ aberto e logada, Esc o recolhe, devolve o foco ao "Menu" e nenhum menu fica aberto', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', ADMIN);
    await within(principal()).findByRole('button', { name: 'Minha conta' });
    await user.click(botao('Menu'));

    await user.keyboard('{Escape}');

    expect(botao('Menu')).toHaveFocus();
    for (const nome of ['Menu', 'Minha conta', 'Administração']) expect(botao(nome)).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-17: com o ☰ aberto e logada, clicar fora o recolhe', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    await within(principal()).findByRole('button', { name: 'Minha conta' });
    await user.click(botao('Menu'));

    await user.click(screen.getByLabelText('Navegação'));

    expect(botao('Menu')).toHaveAttribute('aria-expanded', 'false');
  });

  it('RF-04 / CA-12, RNF-10 / CA-4: a saída que falha com "Minha conta" aberto fecha o menu e leva o foco ao aviso do cabeçalho', async () => {
    authService.sair.mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.'));
    const user = userEvent.setup();
    renderizarCom('/ajuda', usuario('CIDADAO'));
    const lista = await abrirMenu(user, 'Minha conta');

    await user.click(within(lista).getByRole('button', { name: 'Sair' }));

    const aviso = await within(screen.getByRole('banner')).findByRole('alert');
    await waitFor(() => expect(aviso).toHaveFocus());
    expect(botao('Minha conta')).toHaveAttribute('aria-expanded', 'false');
  });

  // 1ª rodada do portão: abaixo de 768 px o rótulo do grupo é texto (span), sem o botão; a lista leva o nome dele (WCAG 1.3.1)
  it.each([
    ['Minha conta', ADMIN],
    ['Administração', ADMIN],
  ])('RNF-10 / CA-17: a lista de "%s" tem o nome acessível do rótulo do grupo (aria-labelledby)', async (nome, quem) => {
    renderizarCom('/ajuda', quem);

    const lista = listaDe(await within(principal()).findByRole('button', { name: nome }));

    expect(lista).toHaveAttribute('aria-labelledby');
    expect(lista).toHaveAccessibleName(nome);
    expect(within(principal()).getByRole('list', { name: nome, hidden: true })).toBe(lista);
  });

  // 1ª rodada do portão: o foco que passa de um grupo ao botão do outro fecha o grupo que ficou para trás
  it('RNF-10 / CA-17: com "Administração" aberto, o Tab do último item até o botão "Minha conta" fecha "Administração"', async () => {
    const user = userEvent.setup();
    renderizarCom('/ajuda', ADMIN);
    const lista = await abrirMenu(user, 'Administração');
    act(() => within(lista).getByRole('link', { name: 'Usuários' }).focus());

    await user.tab();

    expect(botao('Minha conta')).toHaveFocus();
    expect(botao('Administração')).toHaveAttribute('aria-expanded', 'false');
    expect(botao('Minha conta')).toHaveAttribute('aria-expanded', 'false');
  });
});

// Fase 7 (RNF-10 / CA-22, F7-13; classes.md, Navbar): a barra vertical dourada de CA-17 marca também o item de primeiro nível da página
// atual, o botão do grupo fechado que contém a página atual e, abaixo de 768 px, o botão "Menu"; aria-current="page" continua só no link.
// O jsdom não aplica CSS nem media query: o DOM dá a condição (onde está o aria-current) e o texto do CSS dá a barra sobre ela, como
// Toast.test.jsx faz com a animação. A aparência (contraste, largura reservada, sem sublinhado) é conferida no navegador.
describe('Navbar, página atual com o segundo sinal (Fase 7; RNF-10 / CA-22)', () => {
  const CSS = readFileSync('src/components/Navbar/Navbar.module.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  // as regras mais internas (também as de dentro de @media): seletor e declarações
  const REGRAS = [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, seletor, corpo]) => ({ seletor: seletor.trim(), corpo }));
  const ATUAL = /\[aria-current=['"]?page['"]?\]/;
  // a barra dourada sobre a página atual: uma regra com o aria-current no seletor, o trecho dado e o dourado nas declarações
  const temABarra = (trecho) => REGRAS.some(({ seletor, corpo }) => seletor.includes(trecho) && ATUAL.test(seletor) && corpo.includes('var(--cor-ouro)'));
  // nenhuma regra apaga a barra da página atual (como fazia, até a Fase 7, o box-shadow: none do primeiro nível e da tela larga)
  const regrasQueTiramABarra = () => REGRAS.filter(({ seletor, corpo }) => ATUAL.test(seletor) && /box-shadow\s*:\s*none/.test(corpo)).map(({ seletor }) => seletor);
  const atuaisNoCabecalho = () => [...document.querySelectorAll('header [aria-current="page"]')];

  // Fase 8 (CA-22, exceção do visitante, 2026-12-07): "Entrar" e "Criar conta" não têm marca visual de página atual (nem barra, nem cor mais
  // clara, nem a moldura do coral) e o "Menu" não ganha a barra por causa deles; continuam com aria-current="page". Para cada elemento, o
  // seletor de cada regra (as de @media (min-width) entram conforme a largura) é testado no próprio DOM com element.matches, com os nomes
  // das classes trocados pelos do CSS Module; :hover, :focus-visible e :active contam como aplicáveis, para valer também na interação.
  const REGRAS_POR_LARGURA = (() => {
    const regras = [];
    let minimo = null;
    for (const [, media, seletor, corpo] of CSS.matchAll(/@media\s*([^{]+)\{|([^{}]+)\{([^{}]*)\}|\}/g)) {
      if (media !== undefined) {
        const largura = /^\(min-width:\s*(\d+)px\)$/.exec(media.trim());
        minimo = largura ? Number(largura[1]) : Infinity; // outras @media (como prefers-reduced-motion) ficam de fora
      } else if (seletor !== undefined) regras.push({ seletor: seletor.trim(), corpo, minimo: minimo ?? 0 });
      else minimo = null;
    }
    return regras;
  })();
  const INTERACAO = /:(hover|focus-visible|focus-within|focus|active)\b/g;
  const partes = (seletor) => {
    const lista = [''];
    let nivel = 0;
    for (const c of seletor) {
      if (c === '(') nivel += 1;
      if (c === ')') nivel -= 1;
      if (c === ',' && nivel === 0) lista.push('');
      else lista[lista.length - 1] += c;
    }
    return lista.map((parte) => parte.trim());
  };
  const paraODom = (parte) =>
    parte
      .replace(/::?(before|after)\b/g, '')
      .replace(INTERACAO, '')
      .replace(/\.([\w-]+)/g, (trecho, nome) => (styles[nome] ? `.${styles[nome].split(' ')[0]}` : trecho));
  const alcanca = (elemento, parte) => {
    try {
      return elemento.matches(paraODom(parte));
    } catch {
      return false;
    }
  };
  // os trechos de regra que chegam ao elemento na largura dada, em ordem de fonte: { parte, corpo }
  const regrasDe = (elemento, largura) =>
    REGRAS_POR_LARGURA.filter(({ minimo }) => minimo <= largura).flatMap(({ seletor, corpo }) =>
      partes(seletor)
        .filter((parte) => alcanca(elemento, parte))
        .map((parte) => ({ parte, corpo })),
    );
  const MARCA = /inset|var\(--cor-ouro\)|var\(--cor-vinho-profundo\)|var\(--cor-nav-atual\)|var\(--cor-coral-claro\)|var\(--fundo-nav-atual\)/;
  // as regras condicionadas à página atual que desenham alguma marca no elemento (barra, cor mais clara, fundo ou moldura)
  const marcasDaPaginaAtual = (elemento, largura) =>
    regrasDe(elemento, largura)
      .filter(({ parte, corpo }) => ATUAL.test(parte) && MARCA.test(corpo))
      .map(({ parte }) => parte);
  const temBarraDourada = (elemento, largura) =>
    regrasDe(elemento, largura).some(({ parte, corpo }) => ATUAL.test(parte) && /box-shadow\s*:[^;]*inset[^;]*var\(--cor-ouro\)/.test(corpo));
  const temCorDePaginaAtual = (elemento, largura) =>
    regrasDe(elemento, largura).some(({ parte, corpo }) => ATUAL.test(parte) && /(^|[;\s])color\s*:\s*var\(--cor-nav-atual\)/.test(corpo));

  it.each([
    ['/entrar', 'Entrar', 'Criar conta'],
    ['/cadastro', 'Criar conta', 'Entrar'],
    ['/cadastro/organizacao', 'Criar conta', 'Entrar'],
  ])('RNF-10 / CA-22: em %s, a 1280 px, "%s" tem aria-current="page" e nenhuma marca visual de página atual (visitante)', async (caminho, atual, outro) => {
    renderizar(caminho);

    const link = await within(principal()).findByRole('link', { name: atual });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(within(principal()).getByRole('link', { name: outro })).not.toHaveAttribute('aria-current');
    expect(atuaisNoCabecalho()).toEqual([link]);
    expect(marcasDaPaginaAtual(link, 1280), `regras que marcam "${atual}" como página atual`).toEqual([]);
  });

  it.each([
    ['/entrar', 'Entrar'],
    ['/cadastro', 'Criar conta'],
    ['/cadastro/organizacao', 'Criar conta'],
  ])('RNF-10 / CA-22: em %s, a 360 px, com o Menu aberto, "%s" tem aria-current="page", sem marca visual, e o botão Menu não tem a barra (visitante)', async (caminho, atual) => {
    const user = userEvent.setup();
    renderizar(caminho);

    const menu = await within(principal()).findByRole('button', { name: 'Menu' });
    await user.click(menu);
    const link = within(principal()).getByRole('link', { name: atual });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(marcasDaPaginaAtual(link, 360), `regras que marcam "${atual}" como página atual`).toEqual([]);
    expect(marcasDaPaginaAtual(menu, 360), 'regras que dão a barra ao botão Menu').toEqual([]);
  });

  it('RNF-10 / CA-22: o botão coral Criar conta, na própria página, não tem fundo mais claro nem moldura, também no :hover (visitante)', async () => {
    renderizar('/cadastro');

    const criar = await within(principal()).findByRole('link', { name: 'Criar conta' });
    for (const largura of [360, 768, 1280]) {
      // o :hover comum (.cta:hover, sem aria-current) continua: é o retorno de clicável (RNF-09 / CA-4), não marca de página atual
      expect(marcasDaPaginaAtual(criar, largura), `largura ${largura}`).toEqual([]);
    }
  });

  // espaço entre as caixas dos dois itens (o gap da lista mais as margens dos itens e dos links), como o navegador mostra no hover de "Entrar"
  it.each([
    [360, 'vertical, com o Menu aberto'],
    [1280, 'horizontal'],
  ])('RNF-10 / CA-22: a %s px (%s), o espaço entre Entrar e Criar conta é de 16 a 24 px (visitante)', async (largura) => {
    const user = userEvent.setup();
    renderizar('/');

    const menu = await within(principal()).findByRole('button', { name: 'Menu' });
    if (largura < 768) await user.click(menu);
    const entrar = within(principal()).getByRole('link', { name: 'Entrar' });
    const criar = within(principal()).getByRole('link', { name: 'Criar conta' });
    const lista = entrar.closest('ul');
    expect(criar.closest('ul')).toBe(lista);

    const TOKENS = Object.fromEntries(
      [...readFileSync('src/styles/variaveis.css', 'utf8').matchAll(/(--espaco-\d+)\s*:\s*([^;]+);/g)].map(([, nome, valor]) => [nome, valor.trim()]),
    );
    const px = (valor) => {
      const v = valor.trim().replace(/^var\((--[\w-]+)\)$/, (_t, nome) => TOKENS[nome] ?? valor);
      if (v === '0') return 0;
      const medida = /^(-?[\d.]+)(px|rem)$/.exec(v);
      if (!medida) throw new Error(`medida não reconhecida no teste de espaçamento: "${valor}"`);
      return Number(medida[1]) * (medida[2] === 'rem' ? 16 : 1);
    };
    const valores = (valor) => valor.trim().split(/\s+(?![^(]*\))/);
    // última declaração de cada propriedade, em ordem de fonte, no estado sem interação
    // shortcut: ignora a especificidade (só a ordem de fonte); trocar por cascata completa se surgir regra mais específica antes de uma geral
    const declaracoes = (elemento) => {
      const final = {};
      for (const { parte, corpo } of regrasDe(elemento, largura)) {
        if (new RegExp(INTERACAO.source).test(parte)) continue;
        for (const declaracao of corpo.split(';')) {
          const [prop, ...resto] = declaracao.split(':');
          if (resto.length) final[prop.trim()] = resto.join(':').trim();
        }
      }
      return final;
    };
    const vertical = largura < 768;
    const espacoDaLista = () => {
      const d = declaracoes(lista);
      let espaco = 0;
      for (const [prop, valor] of Object.entries(d)) {
        if (prop === 'gap') {
          const [linha, coluna = linha] = valores(valor);
          espaco = px(vertical ? linha : coluna);
        }
        if (prop === (vertical ? 'row-gap' : 'column-gap')) espaco = px(valor);
      }
      return espaco;
    };
    const margem = (elemento, lado) => {
      const d = declaracoes(elemento);
      let total = 0;
      for (const [prop, valor] of Object.entries(d)) {
        if (prop === 'margin') {
          const [cima, direita = cima, baixo = cima, esquerda = direita] = valores(valor);
          total = px({ cima, direita, baixo, esquerda }[lado]);
        }
        const longas = {
          cima: ['margin-top', 'margin-block-start'],
          baixo: ['margin-bottom', 'margin-block-end'],
          esquerda: ['margin-left', 'margin-inline-start'],
          direita: ['margin-right', 'margin-inline-end'],
        };
        if (longas[lado].includes(prop)) total = px(valor);
      }
      return total;
    };
    const [fimDoPrimeiro, inicioDoSegundo] = vertical ? ['baixo', 'cima'] : ['direita', 'esquerda'];
    const espaco =
      espacoDaLista() +
      margem(entrar.closest('li'), fimDoPrimeiro) +
      margem(entrar, fimDoPrimeiro) +
      margem(criar.closest('li'), inicioDoSegundo) +
      margem(criar, inicioDoSegundo);

    expect(espaco, `espaço entre Entrar e Criar conta a ${largura} px`).toBeGreaterThanOrEqual(16);
    expect(espaco, `espaço entre Entrar e Criar conta a ${largura} px`).toBeLessThanOrEqual(24);
  });

  it('RNF-10 / CA-22: quem está logado mantém a barra dourada no botão do grupo fechado e no Menu, e a barra e a cor de página atual no item do painel', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes');

    const botao = await within(principal()).findByRole('button', { name: 'Minha conta' });
    const menu = within(principal()).getByRole('button', { name: 'Menu' });
    expect(temBarraDourada(botao, 1280)).toBe(true);
    expect(temBarraDourada(menu, 360)).toBe(true);

    const lista = await abrirMenu(user, 'Minha conta');
    const item = within(lista).getByRole('link', { name: 'Minhas inscrições' });
    expect(item).toHaveAttribute('aria-current', 'page');
    expect(temBarraDourada(item, 1280)).toBe(true);
    expect(temBarraDourada(item, 360)).toBe(true);
    expect(temCorDePaginaAtual(item, 1280)).toBe(true);
    expect(regrasQueTiramABarra()).toEqual([]);
  });

  it('RNF-10 / CA-22: em /minhas-inscricoes, o botão Minha conta fechado tem a barra, e, aberto, o link tem aria-current e a barra', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes');

    const botao = await within(principal()).findByRole('button', { name: 'Minha conta' });
    expect(botao).toHaveAttribute('aria-expanded', 'false');
    expect(botao).not.toHaveAttribute('aria-current');
    // a condição da barra do botão: o grupo dele contém o link da página atual
    expect(botao.closest('li').querySelector('[aria-current="page"]')).toHaveTextContent('Minhas inscrições');
    expect(temABarra('.botaoGrupo')).toBe(true);

    const lista = await abrirMenu(user, 'Minha conta');

    expect(within(lista).getByRole('link', { name: 'Minhas inscrições' })).toHaveAttribute('aria-current', 'page');
    expect(temABarra('.painel')).toBe(true);
  });

  it('RNF-10 / CA-22: a 360 px, o botão Menu tem a barra', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar('/minhas-inscricoes');

    const menu = await within(principal()).findByRole('button', { name: 'Menu' });
    await waitFor(() => expect(principal().querySelector('[aria-current="page"]')).not.toBeNull());
    expect(menu).not.toHaveAttribute('aria-current');
    expect(temABarra('.botaoMenu')).toBe(true);
  });

  it.each([
    ['visitante', null],
    ['CIDADAO', 'CIDADAO'],
    ['ADMIN', 'ADMIN'],
  ])('RNF-10 / CA-22: na página inicial, nenhum item tem a barra (%s)', async (_caso, perfil) => {
    if (perfil) usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar('/');

    await within(principal()).findByRole('button', { name: perfil ? 'Minha conta' : 'Menu' });
    expect(atuaisNoCabecalho()).toEqual([]);
  });

  // Fase 8 (RNF-10 / CA-24, decisão do usuário em 2026-12-07): abaixo de 768 px o painel do Menu aberto tem fundo próprio, num vinho
  // diferente do vinho profundo do bloco de abertura da página inicial, borda inferior dourada e sombra; a partir de 768 px nada muda.
  // O jsdom não aplica CSS: as declarações vêm do texto do CSS sobre o DOM (regrasDe, acima) e as cores são resolvidas aqui (variáveis
  // de :root e as declaradas nos ancestrais, color-mix em srgb, transparência composta sobre o fundo de baixo) para calcular o contraste.
  // A aparência é conferida no navegador a 360 px, na página inicial e em outra página.
  describe('painel do menu no celular distinto do bloco de abertura (Fase 8; RNF-10 / CA-24)', () => {
    const semComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '');
    const RAIZ = Object.fromEntries(
      [...semComentarios(readFileSync('src/styles/variaveis.css', 'utf8')).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, nome, valor]) => [nome, valor.trim()]),
    );
    const substituir = (valor, vars) => {
      let texto = valor;
      for (let i = 0; i < 10 && texto.includes('var('); i += 1)
        texto = texto.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g, (trecho, nome, padrao) => vars[nome] ?? padrao ?? trecho);
      return texto;
    };
    // última declaração de cada propriedade no estado sem interação (sem :hover, :focus, ::before e ::after)
    // shortcut: ignora a especificidade (só a ordem de fonte), como o teste de espaçamento acima; trocar por cascata completa se precisar
    const declaracoes = (elemento, largura) => {
      const final = {};
      for (const { parte, corpo } of regrasDe(elemento, largura)) {
        if (new RegExp(INTERACAO.source).test(parte) || /::?(before|after)\b/.test(parte)) continue;
        for (const declaracao of corpo.split(';')) {
          const [prop, ...resto] = declaracao.split(':');
          if (resto.length) final[prop.trim()] = resto.join(':').trim();
        }
      }
      return final;
    };
    // as propriedades personalizadas que chegam ao elemento: as de :root e as declaradas nele e nos ancestrais, já substituídas
    const variaveisDe = (elemento, largura) => {
      const cadeia = [];
      for (let e = elemento; e; e = e.parentElement) cadeia.unshift(e);
      const vars = { ...RAIZ };
      for (const e of cadeia)
        for (const [prop, valor] of Object.entries(declaracoes(e, largura))) if (prop.startsWith('--')) vars[prop] = substituir(valor, vars);
      return vars;
    };
    // cor em [r, g, b, alfa] (0 a 255; alfa de 0 a 1)
    const NOMES = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0] };
    const cor = (texto) => {
      const t = texto.trim();
      if (NOMES[t]) return NOMES[t];
      let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);
      if (m) {
        const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
        return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(1);
      }
      m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/.exec(t);
      if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      m = /^color-mix\(\s*in\s+srgb\s*,(.*)\)$/.exec(t);
      if (m) {
        const [a, b] = partes(m[1]).map((parte) => {
          const pct = /\s+([\d.]+)%$/.exec(parte);
          return { c: cor(pct ? parte.slice(0, pct.index) : parte), p: pct ? Number(pct[1]) / 100 : null };
        });
        const pa = a.p ?? (b.p === null ? 0.5 : 1 - b.p);
        const pb = b.p ?? 1 - pa;
        const [wa, wb] = [pa / (pa + pb), pb / (pa + pb)];
        const alfa = a.c[3] * wa + b.c[3] * wb;
        const rgb = [0, 1, 2].map((i) => (alfa === 0 ? 0 : (a.c[i] * a.c[3] * wa + b.c[i] * b.c[3] * wb) / alfa));
        return [...rgb, alfa * Math.min(pa + pb, 1)];
      }
      throw new Error(`cor não reconhecida no teste de contraste: "${texto}"`);
    };
    const sobre = ([r, g, b, a], [r2, g2, b2]) => [r * a + r2 * (1 - a), g * a + g2 * (1 - a), b * a + b2 * (1 - a), 1];
    const luminancia = (c) => {
      const [r, g, b] = c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contraste = (a, b) => {
      const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
      return (claro + 0.05) / (escuro + 0.05);
    };
    const matiz = ([r, g, b]) => {
      const max = Math.max(r, g, b);
      const delta = max - Math.min(r, g, b);
      if (delta === 0) return 0;
      const h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
      return (h * 60 + 360) % 360;
    };
    const mesmaCor = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 0.5);
    // a camada de cor de baixo do background (gradientes e none não contam)
    const corDoFundo = (valor) => {
      const camada = partes(valor).at(-1);
      return camada === 'none' || /gradient\(/.test(camada) ? NOMES.transparent : cor(camada);
    };
    // o bloco de abertura da página inicial: a cor de baixo do background do .hero
    const HERO = semComentarios(readFileSync('src/pages/HomePage/HomePage.module.css', 'utf8')).match(/\.hero\s*\{([^}]*)\}/)[1];
    const FUNDO_DO_BLOCO = corDoFundo(substituir(/background\s*:\s*([^;]+);/.exec(HERO)[1], RAIZ));
    const OURO = [cor(RAIZ['--cor-ouro']), cor(RAIZ['--cor-ouro-claro'])];

    const fundoDeclarado = (elemento, largura) => {
      const d = declaracoes(elemento, largura);
      const valor = d['background-color'] ?? d.background;
      return valor === undefined ? NOMES.transparent : corDoFundo(substituir(valor, variaveisDe(elemento, largura)));
    };
    // o painel cobre o bloco de abertura: os fundos do painel até o elemento, compostos sobre o vinho profundo do bloco
    const fundoEfetivo = (elemento, lista, largura) => {
      const camadas = [];
      for (let e = elemento; e; e = e.parentElement) {
        camadas.unshift(e);
        if (e === lista) break;
      }
      return camadas.reduce((base, e) => sobre(fundoDeclarado(e, largura), base), FUNDO_DO_BLOCO);
    };
    const corDoTexto = (elemento, largura) => {
      for (let e = elemento; e; e = e.parentElement) {
        const valor = declaracoes(e, largura).color;
        if (valor !== undefined) return cor(substituir(valor, variaveisDe(e, largura)));
      }
      throw new Error(`sem cor de texto declarada para "${elemento.textContent.trim()}"`);
    };
    const oculto = (elemento, lista, largura) => {
      for (let e = elemento; e && e !== lista.parentElement; e = e.parentElement) if (declaracoes(e, largura).display === 'none') return true;
      return false;
    };
    const tokensDeCor = (valor) => valor.split(/\s+(?![^(]*\))/).filter((token) => /^(var\(|#|rgba?\(|color-mix\(|white$|black$)/.test(token));
    const bordaInferior = (lista, largura) => {
      const d = declaracoes(lista, largura);
      const valor = d['border-bottom'] ?? d['border-block-end'] ?? d.border;
      if (!valor || /(^|\s)(none|0)(\s|$)/.test(valor)) return null;
      const corDaBorda = d['border-bottom-color'] ?? tokensDeCor(valor)[0];
      return corDaBorda ? cor(substituir(corDaBorda, variaveisDe(lista, largura))) : null;
    };
    const temSombraExterna = (lista, largura) => {
      const valor = declaracoes(lista, largura)['box-shadow'];
      return Boolean(valor) && valor !== 'none' && partes(valor).some((sombra) => !/\binset\b/.test(sombra));
    };

    async function abrirOMenu(perfil, caminho) {
      if (perfil) usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
      const user = userEvent.setup();
      renderizar(caminho);
      if (perfil) await within(principal()).findByRole('button', { name: 'Minha conta' });
      return abrirMenu(user, 'Menu');
    }

    it('RNF-10 / CA-24: a 360 px, o painel aberto tem fundo próprio, num vinho diferente do vinho profundo do bloco de abertura', async () => {
      const lista = await abrirOMenu(null, '/');

      const fundo = fundoDeclarado(lista, 360);
      expect(fundo[3], 'o fundo do painel é opaco (não depende do que está por baixo)').toBe(1);
      expect(mesmaCor(fundo, FUNDO_DO_BLOCO), `fundo do painel [${fundo}] igual ao do bloco de abertura [${FUNDO_DO_BLOCO}]`).toBe(false);
      const h = matiz(fundo);
      expect(h >= 300 || h <= 20, `matiz ${h.toFixed(0)}° fora da faixa do vinho`).toBe(true);
    });

    it('RNF-10 / CA-24: a 360 px, o painel aberto tem borda inferior dourada e sombra', async () => {
      const lista = await abrirOMenu(null, '/');

      const borda = bordaInferior(lista, 360);
      expect(borda, 'o painel aberto não tem borda inferior').not.toBeNull();
      expect(OURO.some((ouro) => mesmaCor(borda, ouro)), `a borda inferior [${borda}] não é dourada`).toBe(true);
      expect(temSombraExterna(lista, 360), 'o painel aberto não tem sombra').toBe(true);
    });

    it('RNF-10 / CA-24: a 360 px, a sombra externa do painel aberto escurece o vinho profundo do bloco de abertura (fica visível sobre ele)', async () => {
      const lista = await abrirOMenu(null, '/');

      const valor = substituir(declaracoes(lista, 360)['box-shadow'] ?? 'none', variaveisDe(lista, 360));
      const compostas = partes(valor)
        .filter((sombra) => sombra.trim() !== 'none' && !/\binset\b/.test(sombra))
        .flatMap((sombra) => tokensDeCor(sombra.trim()).map((token) => sobre(cor(token), FUNDO_DO_BLOCO)));
      expect(compostas.length, `o painel aberto não tem sombra externa com cor: "${valor}"`).toBeGreaterThan(0);
      const visiveis = compostas.filter((c) => !mesmaCor(c, FUNDO_DO_BLOCO) && luminancia(c) < luminancia(FUNDO_DO_BLOCO));
      expect(visiveis.length, `nenhuma sombra de "${valor}" composta sobre o bloco [${FUNDO_DO_BLOCO}] fica diferente e mais escura que ele`).toBeGreaterThan(0);
    });

    it('RNF-10 / CA-24: a borda inferior do painel tem 3:1 ou mais sobre o vinho profundo do bloco de abertura', async () => {
      const lista = await abrirOMenu(null, '/');

      const borda = bordaInferior(lista, 360);
      expect(borda, 'o painel aberto não tem borda inferior').not.toBeNull();
      expect(contraste(sobre(borda, FUNDO_DO_BLOCO), FUNDO_DO_BLOCO)).toBeGreaterThanOrEqual(3);
    });

    it.each([
      ['visitante', null, '/'],
      ['CIDADAO', 'CIDADAO', '/minhas-inscricoes'],
      ['ADMIN', 'ADMIN', '/'],
    ])('RNF-10 / CA-24: a 360 px, o texto de cada item do painel tem 4,5:1 ou mais sobre o fundo (%s)', async (_caso, perfil, caminho) => {
      const lista = await abrirOMenu(perfil, caminho);

      const comTexto = [...lista.querySelectorAll('*')].filter(
        (e) => [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()) && !oculto(e, lista, 360),
      );
      expect(comTexto.length).toBeGreaterThan(0);
      const abaixo = comTexto
        .map((e) => ({ texto: e.textContent.trim(), razao: contraste(corDoTexto(e, 360), fundoEfetivo(e, lista, 360)) }))
        .filter(({ razao }) => razao < 4.5)
        .map(({ texto, razao }) => `${texto}: ${razao.toFixed(2)}:1`);
      expect(abaixo).toEqual([]);
    });

    it('RNF-10 / CA-24: a 360 px, o foco dourado e a barra de página atual (CA-22) têm 3:1 ou mais sobre o fundo do painel', async () => {
      const lista = await abrirOMenu('CIDADAO', '/minhas-inscricoes');

      const item = within(lista).getByRole('link', { name: 'Minhas inscrições' });
      expect(item).toHaveAttribute('aria-current', 'page');
      const fundo = fundoEfetivo(item, lista, 360);
      const foco = cor(substituir('var(--cor-foco)', variaveisDe(item, 360)));
      expect(contraste(foco, fundo), 'foco sobre o fundo do painel').toBeGreaterThanOrEqual(3);

      const sombra = partes(declaracoes(item, 360)['box-shadow'] ?? '').find((s) => /\binset\b/.test(s));
      expect(sombra, 'o item da página atual não tem a barra').toBeDefined();
      const barra = cor(substituir(tokensDeCor(sombra).at(-1), variaveisDe(item, 360)));
      expect(contraste(barra, fundo), 'barra de página atual sobre o fundo do painel').toBeGreaterThanOrEqual(3);
      // e o fundo é o do painel novo, não o vinho profundo de antes
      expect(mesmaCor(fundoDeclarado(lista, 360), FUNDO_DO_BLOCO)).toBe(false);
    });

    it('RNF-10 / CA-24: a partir de 768 px nada muda: a lista fica sem fundo, sem borda e sem sombra, e o painel do grupo segue no vinho profundo', async () => {
      const lista = await abrirOMenu('CIDADAO', '/');

      expect(fundoDeclarado(lista, 1280)[3]).toBe(0);
      expect(bordaInferior(lista, 1280)).toBeNull();
      expect(temSombraExterna(lista, 1280)).toBe(false);
      const painel = await abrirMenu(userEvent.setup(), 'Minha conta');
      expect(mesmaCor(fundoDeclarado(painel, 1280), cor(RAIZ['--cor-vinho-profundo']))).toBe(true);
    });
  });
});
