import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const inscricaoService = vi.hoisted(() => ({
  criar: vi.fn(),
  listarMinhas: vi.fn(),
  atualizarMensagem: vi.fn(),
  cancelar: vi.fn(),
  listarPorOportunidade: vi.fn(),
  alterarStatus: vi.fn(),
}));
vi.mock('../../services/inscricaoService', () => ({ default: inscricaoService, ...inscricaoService }));
// UC-22, "Na tela": o e-mail do próximo passo é o da sessão (SessaoProvider), não vem na resposta
const sessao = vi.hoisted(() => ({
  usuario: { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' },
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import MinhasInscricoesPage from './MinhasInscricoesPage';

// textos de docs/02-requisitos.md (RF-19 a RF-22, revistos pelos cenários da fatia 5) e de UC-22 a UC-24, "Na tela"
const VAZIA = 'Você ainda não se inscreveu em nenhuma oportunidade.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const GRATUITA = 'A participação é gratuita. Desconfie de quem pedir pagamento, senha ou foto de documento.';
const SAIU = 'Esta oportunidade saiu do Tsugira. Não vá ao local nem envie dinheiro ou documentos a quem falar em nome dela.';
// lote do /gate (item 11): o aviso de gratuidade fica só no topo da lista, uma vez, e sai do próximo passo da aceita
const PROXIMO_ACEITA =
  'Próximo passo: a organização vai responder para maria@exemplo.com. Confira também a caixa de spam. Início em 10/01/2027 às 09:00, em Rua da Aurora, 100 — Boa Vista.';
const INICIO_ONLINE = 'Início em 10/01/2027 às 09:00, online.';
const PROXIMO_RECUSADA =
  'Próximo passo: esta inscrição não foi aceita. Veja outras oportunidades na busca. Se cancelar esta inscrição, a organização deixa de ver seu nome, seu e-mail e sua mensagem.';
const ATUALIZOU = (data) => `A organização atualizou esta oportunidade em ${data}, depois da sua inscrição. Confira o início e o local.`;
const NAO_RESPONDEU = 'A organização não respondeu e a oportunidade já começou. Veja outras oportunidades na busca.';
const MENSAGEM_LONGA = 'A mensagem pode ter no máximo 500 caracteres.';
const MENSAGEM_SALVA = 'Mensagem salva.';
const TITULO_CANCELAR = (titulo) => `Cancelar a inscrição em "${titulo}"?`;
// lote do /gate (item 10): linguagem neutra e o que dá para fazer depois
const PERDE_A_VAGA = 'Se sua inscrição já foi aceita, você perde a vaga.';
const NAO_DESFAZ = 'Não dá para desfazer. Enquanto as inscrições estiverem abertas, você pode se inscrever de novo.';
const CANCELADA = 'Inscrição cancelada.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ');
const segue = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// dados fictícios: InscricaoResponse (classes.md), com a oportunidade disponível e o início no futuro
const inscricao = (id, extra = {}) => ({
  id,
  oportunidadeId: 100 + id,
  oportunidadeTitulo: `Oportunidade ${id}`,
  organizacaoNome: 'Coletivo Travessia',
  mensagem: 'Tenho interesse no turno da manhã.',
  status: 'PENDENTE',
  criadoEm: '2026-11-30T10:00:00',
  oportunidadeDisponivel: true,
  oportunidadeInicio: '2027-01-10T09:00:00',
  oportunidadeLocal: 'Rua da Aurora, 100 — Boa Vista',
  oportunidadeModalidade: 'PRESENCIAL',
  oportunidadeEditadaEm: null,
  ...extra,
});
const INDISPONIVEL = { oportunidadeDisponivel: false, oportunidadeInicio: null, oportunidadeLocal: null, oportunidadeModalidade: null, oportunidadeEditadaEm: null };
const CURSO = inscricao(21, { oportunidadeId: 3, oportunidadeTitulo: 'Curso gratuito de informática básica', criadoEm: '2026-12-02T10:00:00' });
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});

// cada inscrição: o item da lista que tem o título
const item = (titulo) => screen.getByText(titulo).closest('li, article');
const botaoEditar = (titulo) => within(item(titulo)).queryByRole('button', { name: /editar/i });
const botaoCancelar = (titulo) => within(item(titulo)).getByRole('button', { name: /^Cancelar/ });
const campoMensagem = () => screen.getByRole('textbox', { name: /^Mensagem/ });
const enviarMensagem = () => within(campoMensagem().closest('form')).getAllByRole('button').find((botao) => botao.type === 'submit');
const endereco = () => new URLSearchParams(roteador.state.location.search);
const paginaPedida = (chamada) => chamada?.[0]?.page ?? 0;
const focoDentro = (elemento) => elemento === document.activeElement || elemento.contains(document.activeElement);
// o título da lista: um título (h1 a h6) com tabIndex="-1" (RNF-10 / CA-12, RF-22 / CA-7)
const focoNoTituloDaLista = () => {
  const ativo = document.activeElement;
  return Boolean(ativo && ativo.matches('h1, h2, h3, h4, h5, h6, [role="heading"]') && ativo.getAttribute('tabindex') === '-1');
};

// o detalhe, só para ver o estado da navegação que o link do título leva (RF-16 / CA-13)
function DetalheFalso() {
  const { state, search, pathname } = useLocation();
  return (
    <>
      <h1>Detalhe {pathname}</h1>
      <p>Consulta do detalhe: {search || 'nenhuma'}</p>
      <p>Lista de origem: {state?.minhasInscricoes ?? 'nenhuma'}</p>
    </>
  );
}

let roteador;
function renderizar(entrada = '/minhas-inscricoes') {
  roteador = createMemoryRouter(
    [
      { path: '/minhas-inscricoes', element: <MinhasInscricoesPage /> },
      { path: '/oportunidades', element: <h1>Buscar oportunidades</h1> },
      { path: '/oportunidades/:id', element: <DetalheFalso /> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

async function aberta(conteudo = [CURSO], entrada) {
  inscricaoService.listarMinhas.mockResolvedValue(pagina(conteudo));
  renderizar(entrada);
  if (conteudo.length) await screen.findByText(conteudo[0].oportunidadeTitulo);
  else await screen.findByText(VAZIA);
}

async function abrirCancelamento(user, titulo) {
  await user.click(botaoCancelar(titulo));
  return screen.findByRole('dialog', { name: TITULO_CANCELAR(titulo) });
}

function pendente() {
  let resolver;
  let rejeitar;
  const promessa = new Promise((res, rej) => {
    resolver = res;
    rejeitar = rej;
  });
  return { promessa, resolver, rejeitar };
}

beforeEach(() => {
  vi.resetAllMocks();
  // RF-20 / CA-8: a data atual dos exemplos é 2026-12-01
  vi.setSystemTime(new Date(2026, 11, 1, 10, 0));
  sessao.retomarRascunho.mockReturnValue(null);
});

afterEach(() => vi.useRealTimers());

describe('MinhasInscricoesPage, estados da lista (UC-22; RF-20 / CA-2; RNF-10 / CA-8)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    inscricaoService.listarMinhas.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RF-20 / CA-2: sem inscrições, mostra "Você ainda não se inscreveu em nenhuma oportunidade." com o atalho para a busca, sem o aviso de gratuidade', async () => {
    await aberta([]);

    expect(screen.getByText(VAZIA)).toBeInTheDocument();
    expect(screen.getAllByRole('link').some((link) => link.getAttribute('href') === '/oportunidades')).toBe(true);
    expect(screen.queryByText(GRATUITA)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra a lista', async () => {
    inscricaoService.listarMinhas.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(pagina([CURSO]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText(CURSO.oportunidadeTitulo)).toBeInTheDocument();
    expect(inscricaoService.listarMinhas).toHaveBeenCalledTimes(2);
  });
});

describe('MinhasInscricoesPage, cada inscrição (UC-22; RF-20)', () => {
  it('RF-20 / CA-1, RNF-10 / CA-5, CA-6: mostra título, organização, data em dd/mm/aaaa, status por extenso e mensagem; pede a página 0 sem size', async () => {
    await aberta([CURSO]);

    const cartao = item(CURSO.oportunidadeTitulo);
    expect(within(cartao).getByText('Coletivo Travessia')).toBeInTheDocument();
    expect(textoDe(cartao)).toContain('02/12/2026');
    expect(textoDe(cartao)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(within(cartao).getByText('Pendente')).toBeInTheDocument();
    expect(within(cartao).getByText(CURSO.mensagem)).toBeInTheDocument();
    expect(within(cartao).getByRole('link', { name: contem(CURSO.oportunidadeTitulo) })).toHaveAttribute('href', '/oportunidades/3');
    expect(paginaPedida(inscricaoService.listarMinhas.mock.calls[0])).toBe(0);
    expect(inscricaoService.listarMinhas.mock.calls[0][0]?.size).toBeUndefined();
  });

  it.each([
    ['ACEITA', 'Aceita'],
    ['RECUSADA', 'Recusada'],
  ])('RF-20 / CA-4, RNF-10 / CA-6: o status %s aparece como "%s"', async (status, texto) => {
    await aberta([inscricao(1, { status })]);

    expect(within(item('Oportunidade 1')).getByText(texto)).toBeInTheDocument();
    expect(textoDe(item('Oportunidade 1'))).not.toContain(status);
  });

  it('RS-20: título e mensagem com marcação HTML aparecem como texto', async () => {
    await aberta([inscricao(1, { oportunidadeTitulo: '<b>Oficina</b>', mensagem: '<img src=x onerror=alert(1)>' })]);

    expect(screen.getByText('<b>Oficina</b>')).toBeInTheDocument();
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
    expect(document.querySelector('main img, img[src="x"]')).toBeNull();
  });

  it('RF-16 / CA-13, RS-07: o link do título leva a página da lista só no estado da navegação', async () => {
    const user = userEvent.setup();
    await aberta([CURSO], '/minhas-inscricoes?pagina=2');

    await user.click(within(item(CURSO.oportunidadeTitulo)).getByRole('link', { name: contem(CURSO.oportunidadeTitulo) }));

    expect(await screen.findByRole('heading', { name: 'Detalhe /oportunidades/3' })).toBeInTheDocument();
    expect(screen.getByText('Lista de origem: ?pagina=2')).toBeInTheDocument();
    expect(screen.getByText('Consulta do detalhe: nenhuma')).toBeInTheDocument();
  });

  it('RF-20 / CA-5: com pelo menos uma inscrição, o aviso de gratuidade fica no topo da lista', async () => {
    await aberta([inscricao(1), inscricao(2)]);

    const aviso = screen.getByText(GRATUITA);
    expect(segue(aviso, item('Oportunidade 1'))).toBe(true);
  });
});

describe('MinhasInscricoesPage, oportunidade indisponível e próximos passos (UC-22; RF-20 / CA-3, CA-5 a CA-8)', () => {
  it.each(['PENDENTE', 'ACEITA', 'RECUSADA'])(
    'RF-20 / CA-3: a inscrição %s de oportunidade indisponível mostra "Esta oportunidade saiu do Tsugira. [...]", o título sem link, sem próximo passo e sem editar, com cancelar',
    async (status) => {
      await aberta([inscricao(1, { status, ...INDISPONIVEL })]);

      const cartao = item('Oportunidade 1');
      expect(within(cartao).getByText(contem(SAIU))).toBeInTheDocument();
      expect(within(cartao).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
      expect(within(cartao).queryByRole('link', { name: contem('Oportunidade 1') })).not.toBeInTheDocument();
      expect(textoDe(cartao)).not.toContain('Próximo passo');
      expect(textoDe(cartao)).not.toContain('Início em');
      expect(botaoEditar('Oportunidade 1')).toBeNull();
      expect(botaoCancelar('Oportunidade 1')).toBeEnabled();
    },
  );

  it('RF-20 / CA-5: a aceita mostra o próximo passo com o e-mail da sessão, o início, o local e o aviso de gratuidade', async () => {
    await aberta([inscricao(1, { status: 'ACEITA' })]);

    expect(textoDe(item('Oportunidade 1'))).toContain(PROXIMO_ACEITA);
  });

  it('RF-20 / CA-5: com a modalidade ONLINE, o início termina em "online."', async () => {
    await aberta([inscricao(1, { status: 'ACEITA', oportunidadeModalidade: 'ONLINE', oportunidadeLocal: null })]);

    const texto = textoDe(item('Oportunidade 1'));
    expect(texto).toContain(INICIO_ONLINE);
    expect(texto).not.toContain('Rua da Aurora');
  });

  it('RF-20 / CA-6: a recusada mostra o próximo passo com o efeito de cancelar e o link Buscar oportunidades', async () => {
    await aberta([inscricao(1, { status: 'RECUSADA' })]);

    const cartao = item('Oportunidade 1');
    expect(textoDe(cartao)).toContain(PROXIMO_RECUSADA);
    expect(within(cartao).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });

  it('RF-20 / CA-7, RS-48: com a edição posterior à inscrição, mostra "A organização atualizou esta oportunidade em 03/12/2026, depois da sua inscrição. [...]"', async () => {
    await aberta([inscricao(1, { criadoEm: '2026-12-02T10:00:00', oportunidadeEditadaEm: '2026-12-03T15:30:00' })]);

    expect(textoDe(item('Oportunidade 1'))).toContain(ATUALIZOU('03/12/2026'));
  });

  it.each([
    ['anterior à inscrição', '2026-12-01T08:00:00'],
    ['nula (nunca editada)', null],
  ])('RF-20 / CA-7, RS-48: com a edição %s, o aviso não aparece', async (_caso, editadaEm) => {
    await aberta([inscricao(1, { criadoEm: '2026-12-02T10:00:00', oportunidadeEditadaEm: editadaEm })]);

    expect(textoDe(item('Oportunidade 1'))).not.toContain('A organização atualizou esta oportunidade');
  });

  it('RF-20 / CA-8: a pendente com o início já passado mostra que a organização não respondeu, com o link para a busca', async () => {
    await aberta([inscricao(1, { oportunidadeInicio: '2026-11-30T09:00:00' })]);

    const cartao = item('Oportunidade 1');
    expect(textoDe(cartao)).toContain(NAO_RESPONDEU);
    expect(within(cartao).getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });

  it('RF-20 / CA-8: a pendente com o início no futuro não mostra o aviso', async () => {
    await aberta([inscricao(1, { oportunidadeInicio: '2026-12-10T09:00:00' })]);

    expect(textoDe(item('Oportunidade 1'))).not.toContain(NAO_RESPONDEU);
  });
});

describe('MinhasInscricoesPage, editar a mensagem (UC-23; RF-21, RF-19 / CA-13)', () => {
  it('RF-21 / CA-7: só a pendente em oportunidade disponível tem o botão de editar a mensagem', async () => {
    await aberta([
      inscricao(1),
      inscricao(2, { status: 'ACEITA' }),
      inscricao(3, { status: 'RECUSADA' }),
      inscricao(4, INDISPONIVEL),
    ]);

    expect(botaoEditar('Oportunidade 1')).toBeInTheDocument();
    expect(botaoEditar('Oportunidade 2')).toBeNull();
    expect(botaoEditar('Oportunidade 3')).toBeNull();
    expect(botaoEditar('Oportunidade 4')).toBeNull();
  });

  it('RF-21 / CA-7: depois de salvar, "Mensagem salva." aparece junto da inscrição, o foco volta ao botão de editar e a lista não é pedida de novo', async () => {
    const nova = 'Posso participar à tarde.';
    inscricaoService.atualizarMensagem.mockResolvedValue({ ...CURSO, mensagem: nova });
    const user = userEvent.setup();
    await aberta([CURSO, inscricao(2)]);

    await user.click(botaoEditar(CURSO.oportunidadeTitulo));
    await user.clear(campoMensagem());
    await user.type(campoMensagem(), nova);
    await user.click(enviarMensagem());

    await waitFor(() => expect(inscricaoService.atualizarMensagem).toHaveBeenCalledOnce());
    expect(inscricaoService.atualizarMensagem.mock.calls[0]).toEqual([21, { mensagem: nova }]);
    const aviso = await screen.findByText(MENSAGEM_SALVA);
    const cartao = item(CURSO.oportunidadeTitulo);
    expect(cartao.contains(aviso) || (segue(aviso, cartao) && !segue(item('Oportunidade 2'), aviso))).toBe(true);
    expect(within(cartao).getByText(nova)).toBeInTheDocument();
    await waitFor(() => expect(botaoEditar(CURSO.oportunidadeTitulo)).toHaveFocus());
    expect(inscricaoService.listarMinhas).toHaveBeenCalledOnce();
  });

  it('RF-19 / CA-13, RS-17: o campo mostra "0 de 500 caracteres" e, com 501, o erro aparece sem chamar a API', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    await user.click(botaoEditar(CURSO.oportunidadeTitulo));
    await user.clear(campoMensagem());
    expect(campoMensagem()).toHaveAccessibleDescription(contem('0 de 500 caracteres'));

    await user.click(campoMensagem());
    await user.paste('a'.repeat(501));
    expect(campoMensagem()).toHaveValue('a'.repeat(501));
    expect(campoMensagem()).toHaveAccessibleDescription(contem('501 de 500 caracteres'));
    await user.click(enviarMensagem());

    await waitFor(() => expect(campoMensagem()).toHaveAccessibleDescription(contem(MENSAGEM_LONGA)));
    expect(inscricaoService.atualizarMensagem).not.toHaveBeenCalled();
  });
});

describe('MinhasInscricoesPage, cancelar (UC-24; RF-22)', () => {
  it('RF-22 / CA-6: a janela pergunta pelo título, avisa da vaga e de que não dá para desfazer, e abre com o foco em "Voltar"', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirCancelamento(user, CURSO.oportunidadeTitulo);

    expect(janela).toHaveAccessibleName(TITULO_CANCELAR(CURSO.oportunidadeTitulo));
    expect(within(janela).getByText(PERDE_A_VAGA)).toBeInTheDocument();
    expect(within(janela).getByText(NAO_DESFAZ)).toBeInTheDocument();
    const cancelar = within(janela).getByRole('button', { name: 'Cancelar inscrição' });
    expect(cancelar.className).toMatch(/danger/);
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim|Cancelar)$/ })).not.toBeInTheDocument();
    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Voltar' })).toHaveFocus());
    expect(cancelar).not.toHaveFocus();
  });

  it('RF-22 / CA-6: Voltar e Esc fecham a janela sem chamar a API e devolvem o foco ao botão que a abriu', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    let janela = await abrirCancelamento(user, CURSO.oportunidadeTitulo);
    await user.click(within(janela).getByRole('button', { name: 'Voltar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(botaoCancelar(CURSO.oportunidadeTitulo)).toHaveFocus());

    janela = await abrirCancelamento(user, CURSO.oportunidadeTitulo);
    expect(janela).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(botaoCancelar(CURSO.oportunidadeTitulo)).toHaveFocus());

    expect(inscricaoService.cancelar).not.toHaveBeenCalled();
  });

  it('RF-22 / CA-1, CA-7: depois de cancelar, a lista é pedida de novo e "Inscrição cancelada." fica onde a inscrição estava, com o foco na seguinte', async () => {
    const [a, b, c] = [inscricao(1, { oportunidadeTitulo: 'Primeira' }), inscricao(2, { oportunidadeTitulo: 'Segunda' }), inscricao(3, { oportunidadeTitulo: 'Terceira' })];
    inscricaoService.listarMinhas.mockResolvedValueOnce(pagina([a, b, c])).mockResolvedValue(pagina([a, c]));
    inscricaoService.cancelar.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Segunda');

    const janela = await abrirCancelamento(user, 'Segunda');
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));

    await waitFor(() => expect(inscricaoService.cancelar).toHaveBeenCalledOnce());
    expect(inscricaoService.cancelar.mock.calls[0][0]).toBe(2);
    const aviso = await screen.findByText(CANCELADA);
    await waitFor(() => expect(screen.queryByText('Segunda')).not.toBeInTheDocument());
    expect(inscricaoService.listarMinhas).toHaveBeenCalledTimes(2);
    expect(paginaPedida(inscricaoService.listarMinhas.mock.calls[1])).toBe(0);
    expect(segue(screen.getByText('Primeira'), aviso) && segue(aviso, screen.getByText('Terceira'))).toBe(true);
    await waitFor(() => expect(focoDentro(item('Terceira'))).toBe(true));
  });

  it('RF-22 / CA-7: cancelando a última inscrição da página, o foco vai para o título da lista', async () => {
    const [a, b] = [inscricao(1, { oportunidadeTitulo: 'Primeira' }), inscricao(2, { oportunidadeTitulo: 'Segunda' })];
    inscricaoService.listarMinhas.mockResolvedValueOnce(pagina([a, b])).mockResolvedValue(pagina([a]));
    inscricaoService.cancelar.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Segunda');

    const janela = await abrirCancelamento(user, 'Segunda');
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));

    await screen.findByText(CANCELADA);
    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
  });

  it('RF-22 / CA-7: cancelando a última inscrição da página 2, a lista volta à página 1', async () => {
    const vinte = Array.from({ length: 20 }, (_, i) => inscricao(100 - i));
    const unica = inscricao(1, { oportunidadeTitulo: 'Única da página 2' });
    let cancelada = false;
    inscricaoService.listarMinhas.mockImplementation(async ({ page = 0 } = {}) => {
      if (!cancelada) return page === 1 ? pagina([unica], { numero: 1, totalPaginas: 2, totalElementos: 21 }) : pagina(vinte, { numero: 0, totalPaginas: 2, totalElementos: 21 });
      return page === 1 ? pagina([], { numero: 1, totalPaginas: 1, totalElementos: 20 }) : pagina(vinte, { numero: 0, totalPaginas: 1, totalElementos: 20 });
    });
    inscricaoService.cancelar.mockImplementation(async () => {
      cancelada = true;
    });
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes?pagina=2');
    await screen.findByText(unica.oportunidadeTitulo);

    const janela = await abrirCancelamento(user, unica.oportunidadeTitulo);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));

    expect(await screen.findByText('Oportunidade 81')).toBeInTheDocument();
    expect(['1', null]).toContain(endereco().get('pagina'));
    expect(await screen.findByText(CANCELADA)).toBeInTheDocument();
    expect(screen.queryByText(/^Página \d+ de \d+$/)).not.toBeInTheDocument();
    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
  });

  it('RF-22 / CA-8: o 404 da nova tentativa, depois de um cancelamento sem confirmação, é tratado como sucesso', async () => {
    const [a, b] = [inscricao(1, { oportunidadeTitulo: 'Primeira' }), inscricao(2, { oportunidadeTitulo: 'Segunda' })];
    inscricaoService.listarMinhas.mockResolvedValueOnce(pagina([a, b])).mockResolvedValue(pagina([a]));
    inscricaoService.cancelar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockRejectedValueOnce(erroApi(404, 'Inscrição não encontrada.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Segunda');

    let janela = await abrirCancelamento(user, 'Segunda');
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));
    expect(await screen.findByText(MSG_REDE)).toBeInTheDocument();
    expect(screen.getByText('Segunda')).toBeInTheDocument();

    if (!screen.queryByRole('dialog')) janela = await abrirCancelamento(user, 'Segunda');
    else janela = screen.getByRole('dialog');
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));

    expect(await screen.findByText(CANCELADA)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Segunda')).not.toBeInTheDocument());
    expect(inscricaoService.cancelar).toHaveBeenCalledTimes(2);
    expect(inscricaoService.listarMinhas).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('Inscrição não encontrada.')).not.toBeInTheDocument();
    expect(screen.queryByText(MSG_REDE)).not.toBeInTheDocument();
  });

  it('RF-22 / CA-5: o 404 sem tentativa anterior aparece como erro', async () => {
    inscricaoService.cancelar.mockRejectedValue(erroApi(404, 'Inscrição não encontrada.'));
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirCancelamento(user, CURSO.oportunidadeTitulo);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));

    expect(await screen.findByText('Inscrição não encontrada.')).toBeInTheDocument();
    expect(screen.queryByText(CANCELADA)).not.toBeInTheDocument();
  });

  it('RNF-09 / CA-2: enquanto o cancelamento não termina, o botão fica carregando e o clique duplo faz uma chamada só', async () => {
    const envio = pendente();
    inscricaoService.cancelar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirCancelamento(user, CURSO.oportunidadeTitulo);
    const botao = within(janela).getByRole('button', { name: 'Cancelar inscrição' });
    await user.click(botao);
    await user.click(botao);

    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    await user.click(botao);
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(inscricaoService.cancelar).toHaveBeenCalledOnce();
    inscricaoService.listarMinhas.mockResolvedValue(pagina([]));
    await act(async () => envio.resolver(undefined));
  });
});

describe('MinhasInscricoesPage, paginação (RNF-10 / CA-12)', () => {
  const VINTE_E_UMA = Array.from({ length: 21 }, (_, i) => inscricao(100 - i));
  const paginada = async ({ page = 0 } = {}) => pagina(VINTE_E_UMA.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 21 });

  it('RNF-10 / CA-12: o título da lista anuncia "Página 2 de 2" e recebe o foco depois de trocar de página', async () => {
    inscricaoService.listarMinhas.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 80')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(paginaPedida(inscricaoService.listarMinhas.mock.calls.at(-1))).toBe(1);
    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
    expect(textoDe(document.activeElement)).toContain('Página 2 de 2');
    expect(screen.getByRole('navigation', { name: 'Paginação' })).not.toContainElement(document.activeElement);
    expect(segue(document.activeElement, item('Oportunidade 80'))).toBe(true);
  });

  it('RNF-10 / CA-12: pagina=9 com 2 páginas mostra a última, trocando a entrada do histórico', async () => {
    inscricaoService.listarMinhas.mockImplementation(paginada);
    renderizar('/minhas-inscricoes?pagina=9');

    expect(await screen.findByText('Oportunidade 80')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(inscricaoService.listarMinhas.mock.calls.map(paginaPedida)).toEqual([8, 1]);
  });

  it('RNF-10 / CA-12: com 20 ou menos, a paginação não aparece', async () => {
    await aberta(Array.from({ length: 20 }, (_, i) => inscricao(i + 1)));

    expect(screen.queryByRole('navigation', { name: 'Paginação' })).not.toBeInTheDocument();
  });
});

describe('MinhasInscricoesPage, lote de correções do /gate da fatia 5', () => {
  async function editarESalvar(user, titulo, texto) {
    await user.click(botaoEditar(titulo));
    await user.clear(campoMensagem());
    await user.type(campoMensagem(), texto);
    await user.click(enviarMensagem());
  }

  it('RF-20 / CA-5: com duas inscrições aceitas, "A participação é gratuita. [...]" aparece uma vez só', async () => {
    await aberta([inscricao(1, { status: 'ACEITA' }), inscricao(2, { status: 'ACEITA' })]);

    expect(textoDe(document.body).split(GRATUITA)).toHaveLength(2);
  });

  it('RS-48, RF-20 / CA-3, CA-7: a oportunidade indisponível com oportunidadeEditadaEm preenchido não mostra o aviso de edição', async () => {
    await aberta([inscricao(1, { ...INDISPONIVEL, criadoEm: '2026-12-02T10:00:00', oportunidadeEditadaEm: '2026-12-03T15:30:00' })]);

    const cartao = item('Oportunidade 1');
    expect(textoDe(cartao)).toContain(SAIU);
    expect(textoDe(cartao)).not.toContain('A organização atualizou esta oportunidade');
  });

  it('NBR 17225, RNF-02: o título de cada inscrição é um h3 sob o h2 do título da lista', async () => {
    await aberta([inscricao(1), inscricao(2)]);

    const h2 = screen.getByRole('heading', { level: 2, name: 'Inscrições' });
    const h3 = screen.getByRole('heading', { level: 3, name: 'Oportunidade 1' });
    expect(segue(h2, h3)).toBe(true);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });

  it('RF-21 / CA-7, react-components regra 12: "Mensagem salva." vem logo depois do botão "Editar mensagem", dentro do cartão, e o foco volta ao botão', async () => {
    inscricaoService.atualizarMensagem.mockResolvedValue({ ...CURSO, mensagem: 'Posso participar à tarde.' });
    const user = userEvent.setup();
    await aberta([CURSO, inscricao(2)]);

    await editarESalvar(user, CURSO.oportunidadeTitulo, 'Posso participar à tarde.');

    const aviso = await screen.findByText(MENSAGEM_SALVA);
    await waitFor(() => expect(botaoEditar(CURSO.oportunidadeTitulo)).toHaveFocus());
    const editar = botaoEditar(CURSO.oportunidadeTitulo);
    const acoes = editar.parentElement;
    expect([editar.nextElementSibling, acoes.nextElementSibling].some((elemento) => elemento?.contains(aviso))).toBe(true);
  });

  it('RS-17, RF-21 / CA-3: o 400 com campos.mensagem leva o foco ao campo, e sair do campo não apaga o erro do servidor', async () => {
    const ERRO_DO_SERVIDOR = 'A mensagem tem caracteres que não são aceitos.';
    inscricaoService.atualizarMensagem.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { mensagem: ERRO_DO_SERVIDOR }));
    const user = userEvent.setup();
    await aberta([CURSO]);

    await editarESalvar(user, CURSO.oportunidadeTitulo, 'Posso participar à tarde.');

    await waitFor(() => expect(campoMensagem()).toHaveAccessibleDescription(contem(ERRO_DO_SERVIDOR)));
    await waitFor(() => expect(campoMensagem()).toHaveFocus());
    await user.tab();

    expect(campoMensagem()).not.toHaveFocus();
    expect(campoMensagem()).toHaveAccessibleDescription(contem(ERRO_DO_SERVIDOR));
  });

  it('RNF-10 / CA-14: o envio da mensagem recusado pela regra de tamanho mostra o erro no campo e o título da aba fica sem o prefixo Erro:', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    await user.click(botaoEditar(CURSO.oportunidadeTitulo));
    await user.clear(campoMensagem());
    await user.paste('a'.repeat(501));
    await user.click(enviarMensagem());

    await waitFor(() => expect(campoMensagem()).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Minhas inscrições · Tsugira');
  });

  it('RNF-10 / CA-7: editando a mensagem com o texto alterado, sair por um link pergunta "Sair sem salvar?" e a tela não muda', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    await user.click(botaoEditar(CURSO.oportunidadeTitulo));
    await user.type(campoMensagem(), ' Posso à tarde.');
    await user.click(within(item(CURSO.oportunidadeTitulo)).getByRole('link', { name: contem(CURSO.oportunidadeTitulo) }));

    expect(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/minhas-inscricoes');
    expect(campoMensagem()).toHaveValue(`${CURSO.mensagem} Posso à tarde.`);
  });

  it('RF-22 / CA-7, react-components regra 12: cancelando a última inscrição da página 2, a página 1 abre com "Inscrição cancelada." junto do título da lista, antes da lista', async () => {
    const vinte = Array.from({ length: 20 }, (_, i) => inscricao(100 - i));
    const unica = inscricao(1, { oportunidadeTitulo: 'Única da página 2' });
    let cancelada = false;
    inscricaoService.listarMinhas.mockImplementation(async ({ page = 0 } = {}) => {
      if (!cancelada) return page === 1 ? pagina([unica], { numero: 1, totalPaginas: 2, totalElementos: 21 }) : pagina(vinte, { numero: 0, totalPaginas: 2, totalElementos: 21 });
      return page === 1 ? pagina([], { numero: 1, totalPaginas: 1, totalElementos: 20 }) : pagina(vinte, { numero: 0, totalPaginas: 1, totalElementos: 20 });
    });
    inscricaoService.cancelar.mockImplementation(async () => {
      cancelada = true;
    });
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes?pagina=2');
    await screen.findByText(unica.oportunidadeTitulo);

    const janela = await abrirCancelamento(user, unica.oportunidadeTitulo);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar inscrição' }));

    await screen.findByText('Oportunidade 100');
    const aviso = await screen.findByText(CANCELADA);
    expect(segue(screen.getByRole('heading', { level: 1 }), aviso)).toBe(true);
    expect(segue(aviso, item('Oportunidade 100'))).toBe(true);
    expect(aviso.closest('li')).toBeNull();
  });
});
