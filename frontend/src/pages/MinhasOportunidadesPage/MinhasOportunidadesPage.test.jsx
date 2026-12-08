import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useParams } from 'react-router';

const organizacaoService = vi.hoisted(() => ({ buscarMinha: vi.fn(), listarMinhasOportunidades: vi.fn() }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
const oportunidadeService = vi.hoisted(() => ({
  buscar: vi.fn(),
  detalhar: vi.fn(),
  criar: vi.fn(),
  atualizar: vi.fn(),
  remover: vi.fn(),
}));
vi.mock('../../services/oportunidadeService', () => ({ default: oportunidadeService, ...oportunidadeService }));
const sessao = vi.hoisted(() => ({
  usuario: { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' },
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import MinhasOportunidadesPage from './MinhasOportunidadesPage';

// textos de docs/02-requisitos.md (RF-12, RF-14) e de UC-16 e UC-18, "Na tela"
const VAZIA = 'Você ainda não publicou oportunidades.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const NAO_APROVADA = 'Suas oportunidades não aparecem na busca enquanto a organização não for aprovada. Veja o motivo em Minha organização.';
// RF-12 / CA-6 (/gate da fatia 4): a PENDENTE não tem motivo para ver
const EM_ANALISE =
  'Sua organização está em análise. Depois que ela for aprovada, você poderá publicar e suas oportunidades aparecerão na busca. Acompanhe o resultado em Minha organização.';
const TITULO_REMOVER = (titulo) => `Remover a oportunidade "${titulo}"?`;
// RF-14 / CA-1 (consequência principal acrescentada no /gate da fatia 4)
const TEXTO_REMOVER = "A oportunidade sai da busca e da sua lista em Minhas oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer.";
const REMOVIDA = (titulo) => `Oportunidade "${titulo}" removida.`;
const PUBLICADA = (titulo) => `Oportunidade "${titulo}" publicada.`;
const SALVAS = 'Alterações salvas.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ');
const segue = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// dados fictícios (RF-12 / CA-1, CA-3, CA-5): MinhaOportunidadeResponse
const minha = (id, extra = {}) => ({
  id,
  titulo: `Oportunidade ${id}`,
  organizacaoNome: 'Coletivo Travessia',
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
  removidaPeloAdminEm: null,
  motivoRemocao: null,
  ...extra,
});
const CURSO = minha(11, { titulo: 'Curso gratuito de informática básica', resumo: 'Aulas de computador para iniciantes.' });
const OFICINA = minha(12, { titulo: 'Oficina de currículo', resumo: 'Montagem de currículo e simulação de entrevista.', categoriaNome: 'Emprego e renda', prazo: '2026-11-30', aberta: false, vagas: 15 });
const REMOVIDA_PELO_ADMIN = minha(13, {
  titulo: 'Plantão de saúde',
  resumo: 'Atendimento de saúde gratuito no bairro.',
  removidaPeloAdminEm: '2026-12-01T10:30:00',
  motivoRemocao: 'Oferece atendimento de saúde, o que o edital não permite',
});
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});
const organizacao = (status) => ({
  id: 7,
  nome: 'Coletivo Travessia',
  descricao: 'Oficinas gratuitas de documentação e renda.',
  cidade: 'Recife',
  uf: 'PE',
  link: null,
  status,
  motivoRejeicao: status === 'REJEITADA' ? 'Descrição insuficiente para a análise.' : null,
  criadoEm: '2026-12-01T10:00:00',
});

// o cartão de cada oportunidade: o item da lista que tem o título
const cartao = (titulo) => screen.getByText(titulo).closest('li, article');
const acoes = (titulo, rotulo) => within(cartao(titulo)).queryAllByRole(rotulo === 'Editar' ? 'link' : 'button', { name: new RegExp(`^${rotulo}`) });
const endereco = () => new URLSearchParams(roteador.state.location.search);
const paginaPedida = (chamada) => chamada?.[0]?.page ?? 0;

function EdicaoFalsa() {
  const { id } = useParams();
  return <h1>Editar oportunidade {id}</h1>;
}

let roteador;
function renderizar(entrada = '/minhas-oportunidades') {
  roteador = createMemoryRouter(
    [
      { path: '/minhas-oportunidades', element: <MinhasOportunidadesPage /> },
      { path: '/minhas-oportunidades/:id/editar', element: <EdicaoFalsa /> },
      { path: '/minha-organizacao', element: <h1>Minha organização</h1> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

async function aberta(conteudo = [CURSO, OFICINA], { status = 'APROVADA', entrada } = {}) {
  organizacaoService.listarMinhasOportunidades.mockResolvedValue(pagina(conteudo));
  organizacaoService.buscarMinha.mockResolvedValue(organizacao(status));
  renderizar(entrada);
  if (conteudo.length) await screen.findByText(conteudo[0].titulo);
  else await screen.findByText(VAZIA);
  await waitFor(() => expect(organizacaoService.buscarMinha).toHaveBeenCalled());
}

async function abrirRemocao(user, titulo) {
  await user.click(acoes(titulo, 'Remover')[0]);
  return screen.findByRole('dialog', { name: TITULO_REMOVER(titulo) });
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
  sessao.retomarRascunho.mockReturnValue(null);
});

describe('MinhasOportunidadesPage, estados da lista (UC-16; RNF-10 / CA-8)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    organizacaoService.listarMinhasOportunidades.mockReturnValue(new Promise(() => {}));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RF-12 / CA-2: sem oportunidades, mostra "Você ainda não publicou oportunidades."', async () => {
    await aberta([]);

    expect(screen.getByText(VAZIA)).toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra a lista', async () => {
    organizacaoService.listarMinhasOportunidades.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(pagina([CURSO]));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText(CURSO.titulo)).toBeInTheDocument();
    expect(organizacaoService.listarMinhasOportunidades).toHaveBeenCalledTimes(2);
  });
});

describe('MinhasOportunidadesPage, cartões (RF-12)', () => {
  it('RF-12 / CA-1, RNF-10 / CA-5: cada cartão mostra título, categoria, prazo em dd/mm/aaaa, vagas e a situação Aberta ou Encerrada', async () => {
    await aberta();

    const curso = textoDe(cartao(CURSO.titulo));
    expect(curso).toContain('Inclusão digital');
    expect(curso).toContain('31/12/2026');
    expect(curso).toContain('30 vagas no total');
    expect(curso).toContain('Aberta');
    const oficina = textoDe(cartao(OFICINA.titulo));
    expect(oficina).toContain('Emprego e renda');
    expect(oficina).toContain('30/11/2026');
    expect(oficina).toContain('15 vagas no total');
    expect(oficina).toContain('Encerrada');
    expect(textoDe(document.body)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it('RF-12 / CA-1: a lista é pedida sem size, com page = 0 na primeira página', async () => {
    await aberta();

    const parametros = organizacaoService.listarMinhasOportunidades.mock.calls[0][0] ?? {};
    expect(parametros.page ?? 0).toBe(0);
    expect(parametros).not.toHaveProperty('size');
  });

  it('RS-50: a oportunidade removida pelo ADMIN aparece em Minhas oportunidades com a data e o motivo, sem ações', async () => {
    await aberta([REMOVIDA_PELO_ADMIN, CURSO]);

    const item = cartao(REMOVIDA_PELO_ADMIN.titulo);
    expect(textoDe(item)).toContain('Removida pelo administrador em 01/12/2026. Motivo: Oferece atendimento de saúde, o que o edital não permite.');
    expect(textoDe(item)).not.toMatch(/Aberta|Encerrada/);
    expect(within(item).queryByRole('link', { name: /^Editar/ })).not.toBeInTheDocument();
    expect(within(item).queryByRole('button', { name: /^Remover/ })).not.toBeInTheDocument();
    expect(within(item).queryByRole('link', { name: /Ver inscrições/ })).not.toBeInTheDocument();
    expect(within(item).queryByRole('button', { name: /Ver inscrições/ })).not.toBeInTheDocument();
  });

  it('RF-12 / CA-3: quando o motivo já termina com ponto, o ponto final do aviso não se repete', async () => {
    await aberta([{ ...REMOVIDA_PELO_ADMIN, motivoRemocao: 'Oferece atendimento de saúde.' }]);

    const texto = textoDe(cartao(REMOVIDA_PELO_ADMIN.titulo));
    expect(texto).toContain('Motivo: Oferece atendimento de saúde.');
    expect(texto).not.toContain('saúde..');
  });

  it('RS-20: texto com marcação HTML aparece como texto (título, resumo e motivo da remoção)', async () => {
    const titulo = '<img src=x onerror=alert(1)>Plantão';
    const resumo = '<img src=x onerror=alert(1)>Atendimento no bairro';
    await aberta([{ ...REMOVIDA_PELO_ADMIN, titulo, resumo, motivoRemocao: '<b>Saúde</b> não é permitida pelo edital' }]);

    expect(screen.getByText(titulo)).toBeInTheDocument();
    expect(screen.getByText(resumo)).toBeInTheDocument();
    expect(screen.getByText(contem('<b>Saúde</b> não é permitida pelo edital'))).toBeInTheDocument();
    expect(document.body.querySelector('img[src="x"], b')).toBeNull();
  });

  it('RF-12 / CA-8: o cartão mostra o resumo, também na removida', async () => {
    const longo = `${Array(14).fill('abcdefghi').join(' ')}…`;
    const comResumoLongo = minha(14, { titulo: 'Oficina de leitura', resumo: longo });
    await aberta([OFICINA, REMOVIDA_PELO_ADMIN, comResumoLongo]);

    for (const dados of [OFICINA, REMOVIDA_PELO_ADMIN, comResumoLongo]) {
      const item = cartao(dados.titulo);
      const resumo = within(item).getByText(dados.resumo);
      expect(segue(within(item).getByText(dados.titulo), resumo)).toBe(true);
    }
    expect(textoDe(cartao(OFICINA.titulo))).not.toContain('entrevista.…');
  });

  it('RF-12 / CA-6: organização aprovada não vê o aviso, e os cartões têm "Editar" e "Remover"', async () => {
    await aberta([CURSO], { status: 'APROVADA' });

    expect(screen.queryByText(contem(NAO_APROVADA))).not.toBeInTheDocument();
    expect(acoes(CURSO.titulo, 'Editar')).toHaveLength(1);
    expect(acoes(CURSO.titulo, 'Editar')[0]).toHaveAttribute('href', '/minhas-oportunidades/11/editar');
    expect(acoes(CURSO.titulo, 'Remover')).toHaveLength(1);
  });

  it.each([
    ['REJEITADA', NAO_APROVADA],
    ['PENDENTE', EM_ANALISE],
  ])('RF-12 / CA-6: organização %s vê o aviso do seu status e os cartões sem Editar, com Remover', async (status, texto) => {
    await aberta([CURSO, OFICINA], { status });

    // "Minha organização" é um <a> dentro do aviso: casa o trecho antes do link e confere a frase inteira no aviso
    const trecho = await screen.findByText(contem(texto.split(' Minha organização')[0]));
    const aviso = trecho.closest('[role="alert"], [role="status"]') ?? trecho;
    expect(textoDe(aviso)).toContain(texto);
    expect(within(aviso).getByRole('link', { name: 'Minha organização' })).toHaveAttribute('href', '/minha-organizacao');
    expect(segue(aviso, screen.getByText(CURSO.titulo))).toBe(true);
    for (const { titulo } of [CURSO, OFICINA]) {
      expect(acoes(titulo, 'Editar')).toHaveLength(0);
      expect(acoes(titulo, 'Remover')).toHaveLength(1);
    }
  });
});

// fatia 5: o acesso à lista de inscritos (UC-16, UC-19; RF-23 / CA-8), só com a organização APROVADA e nunca na removida
describe('MinhasOportunidadesPage, Ver inscrições (RF-23 / CA-8)', () => {
  const verInscricoes = (titulo) => within(cartao(titulo)).queryAllByRole('link', { name: /^Ver inscrições/ });

  it('RF-23 / CA-8: "Ver inscrições" aparece nos cartões da organização aprovada e leva à lista de inscritos de cada oportunidade', async () => {
    await aberta([CURSO, OFICINA], { status: 'APROVADA' });

    expect(verInscricoes(CURSO.titulo)).toHaveLength(1);
    expect(verInscricoes(CURSO.titulo)[0]).toHaveAttribute('href', '/minhas-oportunidades/11/inscricoes');
    expect(verInscricoes(OFICINA.titulo)[0]).toHaveAttribute('href', '/minhas-oportunidades/12/inscricoes');
  });

  it.each(['PENDENTE', 'REJEITADA'])('RF-23 / CA-8: "Ver inscrições" não aparece com a organização %s', async (status) => {
    await aberta([CURSO, OFICINA], { status });

    expect(screen.queryByRole('link', { name: /^Ver inscrições/ })).not.toBeInTheDocument();
  });

  it('RF-23 / CA-8: "Ver inscrições" não aparece na oportunidade removida', async () => {
    await aberta([CURSO, REMOVIDA_PELO_ADMIN], { status: 'APROVADA' });

    expect(verInscricoes(CURSO.titulo)).toHaveLength(1);
    expect(verInscricoes(REMOVIDA_PELO_ADMIN.titulo)).toHaveLength(0);
  });
});

describe('MinhasOportunidadesPage, paginação no endereço (RNF-10 / CA-12)', () => {
  const VINTE_E_UMA = Array.from({ length: 21 }, (_, i) => minha(100 - i));
  const paginada = async ({ page = 0 } = {}) => pagina(VINTE_E_UMA.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 21 });

  beforeEach(() => organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA')));

  it('RNF-10 / CA-12: com 21, mostra "Página 1 de 2"; "Próxima" põe pagina=2 no endereço e pede page 1', async () => {
    organizacaoService.listarMinhasOportunidades.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 80')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(paginaPedida(organizacaoService.listarMinhasOportunidades.mock.calls.at(-1))).toBe(1);
  });

  // RNF-10 / CA-12 revisto em 2026-12-04: vale também para Minhas oportunidades (decisão do usuário, por consistência)
  it('RNF-10 / CA-12: o título da lista anuncia "Página 2 de 2" e recebe o foco depois de trocar de página', async () => {
    organizacaoService.listarMinhasOportunidades.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 80')).toBeInTheDocument();
    const ativo = () => document.activeElement;
    await waitFor(() => expect(ativo().matches('h1, h2, h3, h4, h5, h6, [role="heading"]') && ativo().getAttribute('tabindex') === '-1' && textoDe(ativo()).includes('Página 2 de 2')).toBe(true));
    expect(screen.getByRole('navigation', { name: 'Paginação' })).not.toContainElement(ativo());
    expect(segue(ativo(), cartao('Oportunidade 80'))).toBe(true);
  });

  it('RNF-10 / CA-12: o endereço com pagina=2 abre a página 2', async () => {
    organizacaoService.listarMinhasOportunidades.mockImplementation(paginada);
    renderizar('/minhas-oportunidades?pagina=2');

    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    expect(paginaPedida(organizacaoService.listarMinhasOportunidades.mock.calls[0])).toBe(1);
  });

  it('RNF-10 / CA-12: pagina=9 com 2 páginas mostra a última, trocando a entrada do histórico, com 2 chamadas', async () => {
    organizacaoService.listarMinhasOportunidades.mockImplementation(paginada);
    renderizar('/minhas-oportunidades?pagina=9');

    expect(await screen.findByText('Oportunidade 80')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(organizacaoService.listarMinhasOportunidades.mock.calls.map(paginaPedida)).toEqual([8, 1]);
  });

  it('RNF-10 / CA-12: pagina=abc no endereço é ignorada e vale a página 1', async () => {
    organizacaoService.listarMinhasOportunidades.mockImplementation(paginada);
    renderizar('/minhas-oportunidades?pagina=abc');

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
    expect(paginaPedida(organizacaoService.listarMinhasOportunidades.mock.calls[0])).toBe(0);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-12: com 20 ou menos, a paginação não aparece', async () => {
    await aberta(Array.from({ length: 20 }, (_, i) => minha(i + 1)));

    expect(screen.queryByText(/^Página \d+ de \d+$/)).not.toBeInTheDocument();
  });
});

describe('MinhasOportunidadesPage, chegada de outra tela (RF-11 / CA-17, RF-13 / CA-10)', () => {
  beforeEach(() => organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA')));

  it('RF-11 / CA-17, RNF-10 / CA-15: depois de publicar, o aviso passageiro aparece junto do cartão novo, e o foco vai para o cartão', async () => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValue(pagina([CURSO, OFICINA]));
    renderizar({ pathname: '/minhas-oportunidades', state: { mensagem: PUBLICADA(CURSO.titulo), oportunidadeId: 11 } });

    const aviso = await screen.findByText(PUBLICADA(CURSO.titulo));
    expect(aviso.closest('[role="status"]')).not.toBeNull();
    const doCurso = cartao(CURSO.titulo);
    expect(doCurso.contains(aviso) || (segue(doCurso, aviso) && segue(aviso, screen.getByText(OFICINA.titulo)))).toBe(true);
    await waitFor(() => expect(doCurso === document.activeElement || doCurso.contains(document.activeElement)).toBe(true));
    expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
  });

  it('RF-13 / CA-10: depois de salvar, com pagina=2 no endereço, mostra a página 2 com "Alterações salvas." junto do cartão editado, que recebe o foco', async () => {
    const segunda = minha(80, { titulo: 'Oficina de currículo' });
    organizacaoService.listarMinhasOportunidades.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(page === 1 ? [segunda] : Array.from({ length: 20 }, (_, i) => minha(100 - i)), { numero: page, totalPaginas: 2, totalElementos: 21 }),
    );
    renderizar({ pathname: '/minhas-oportunidades', search: '?pagina=2', state: { mensagem: SALVAS, oportunidadeId: 80 } });

    const aviso = await screen.findByText(SALVAS);
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    const item = cartao(segunda.titulo);
    expect(item.contains(aviso) || segue(item, aviso)).toBe(true);
    await waitFor(() => expect(item === document.activeElement || item.contains(document.activeElement)).toBe(true));
  });

  it('RS-07: a mensagem e o id vêm só do estado da navegação: nada vai para o endereço', async () => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValue(pagina([CURSO]));
    renderizar({ pathname: '/minhas-oportunidades', state: { mensagem: PUBLICADA(CURSO.titulo), oportunidadeId: 11 } });

    await screen.findByText(PUBLICADA(CURSO.titulo));
    expect(roteador.state.location.search).not.toMatch(/mensagem|oportunidadeId/);
  });
});

describe('MinhasOportunidadesPage, remoção pela dona (UC-18; RF-14)', () => {
  it('RF-14 / CA-1: a janela da dona não tem motivo e abre com o foco em Cancelar', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirRemocao(user, CURSO.titulo);

    expect(janela).toHaveAccessibleName(TITULO_REMOVER(CURSO.titulo));
    expect(within(janela).getByText(TEXTO_REMOVER)).toBeInTheDocument();
    expect(within(janela).queryByRole('textbox')).not.toBeInTheDocument();
    const remover = within(janela).getByRole('button', { name: 'Remover oportunidade' });
    expect(remover.className).toMatch(/danger/);
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim|Remover)$/ })).not.toBeInTheDocument();
    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Cancelar' })).toHaveFocus());
    expect(remover).not.toHaveFocus();
  });

  it('RF-14 / CA-4: Cancelar e Esc fecham a janela sem chamar a API', async () => {
    const user = userEvent.setup();
    await aberta([CURSO]);

    let janela = await abrirRemocao(user, CURSO.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    janela = await abrirRemocao(user, CURSO.titulo);
    expect(janela).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(oportunidadeService.remover).not.toHaveBeenCalled();
  });

  it('RF-14 / CA-1, RS-50: "Remover oportunidade" chama remover(id) sem corpo', async () => {
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberta([CURSO, OFICINA]);

    const janela = await abrirRemocao(user, CURSO.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    await waitFor(() => expect(oportunidadeService.remover).toHaveBeenCalledOnce());
    expect(oportunidadeService.remover.mock.calls[0][0]).toBe(11);
    expect(oportunidadeService.remover.mock.calls[0][1]).toBeUndefined();
  });

  it('RF-14 / CA-7: depois de remover, a lista recarrega na mesma página, o aviso fica no lugar do cartão e o foco vai para o cartão vizinho (o próximo)', async () => {
    const [a, b, c] = [minha(1, { titulo: 'Primeira' }), minha(2, { titulo: 'Segunda' }), minha(3, { titulo: 'Terceira' })];
    organizacaoService.listarMinhasOportunidades.mockResolvedValueOnce(pagina([a, b, c])).mockResolvedValue(pagina([a, c]));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Segunda');

    const janela = await abrirRemocao(user, 'Segunda');
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    const aviso = await screen.findByText(REMOVIDA('Segunda'));
    await waitFor(() => expect(screen.queryByText('Segunda')).not.toBeInTheDocument());
    expect(organizacaoService.listarMinhasOportunidades).toHaveBeenCalledTimes(2);
    expect(paginaPedida(organizacaoService.listarMinhasOportunidades.mock.calls[1])).toBe(0);
    expect(segue(screen.getByText('Primeira'), aviso) && segue(aviso, screen.getByText('Terceira'))).toBe(true);
    const terceira = cartao('Terceira');
    await waitFor(() => expect(terceira === document.activeElement || terceira.contains(document.activeElement)).toBe(true));
  });

  it('RF-14 / CA-7: removendo o último cartão da página, o foco vai para o anterior', async () => {
    const [a, b] = [minha(1, { titulo: 'Primeira' }), minha(2, { titulo: 'Segunda' })];
    organizacaoService.listarMinhasOportunidades.mockResolvedValueOnce(pagina([a, b])).mockResolvedValue(pagina([a]));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Segunda');

    const janela = await abrirRemocao(user, 'Segunda');
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    await screen.findByText(REMOVIDA('Segunda'));
    const primeira = cartao('Primeira');
    await waitFor(() => expect(primeira === document.activeElement || primeira.contains(document.activeElement)).toBe(true));
  });

  it('RF-14 / CA-7: na página 2 com um só cartão, remover leva à página 1, com o aviso no fim da lista e o foco no último cartão', async () => {
    const vinte = Array.from({ length: 20 }, (_, i) => minha(100 - i));
    const unica = minha(1, { titulo: 'Única da página 2' });
    let removida = false;
    organizacaoService.listarMinhasOportunidades.mockImplementation(async ({ page = 0 } = {}) => {
      if (!removida) return page === 1 ? pagina([unica], { numero: 1, totalPaginas: 2, totalElementos: 21 }) : pagina(vinte, { numero: 0, totalPaginas: 2, totalElementos: 21 });
      return page === 1 ? pagina([], { numero: 1, totalPaginas: 1, totalElementos: 20 }) : pagina(vinte, { numero: 0, totalPaginas: 1, totalElementos: 20 });
    });
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.remover.mockImplementation(async () => {
      removida = true;
    });
    const user = userEvent.setup();
    renderizar('/minhas-oportunidades?pagina=2');
    await screen.findByText(unica.titulo);

    const janela = await abrirRemocao(user, unica.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    expect(await screen.findByText('Oportunidade 81')).toBeInTheDocument();
    expect(['1', null]).toContain(endereco().get('pagina'));
    const aviso = await screen.findByText(REMOVIDA(unica.titulo));
    expect(segue(screen.getByText('Oportunidade 81'), aviso)).toBe(true);
    const ultimo = cartao('Oportunidade 81');
    await waitFor(() => expect(ultimo === document.activeElement || ultimo.contains(document.activeElement)).toBe(true));
    expect(document.activeElement).not.toBe(document.body);
  });

  it('RF-14 / CA-7: removendo a única oportunidade, mostra a lista vazia e o foco vai para o título da lista', async () => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValueOnce(pagina([CURSO])).mockResolvedValue(pagina([]));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CURSO.titulo);

    const janela = await abrirRemocao(user, CURSO.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    expect(await screen.findByText(VAZIA)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
    expect(document.activeElement).not.toBe(document.body);
  });

  it('RNF-09 / CA-2: enquanto a remoção não termina, o botão fica carregando e o clique duplo faz uma chamada só', async () => {
    const envio = pendente();
    oportunidadeService.remover.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirRemocao(user, CURSO.titulo);
    const remover = within(janela).getByRole('button', { name: 'Remover oportunidade' });
    await user.dblClick(remover);

    await waitFor(() => expect(remover).toHaveAttribute('aria-busy', 'true'));
    expect(oportunidadeService.remover).toHaveBeenCalledOnce();
    await act(async () => envio.resolver(undefined));
  });

  it.each([
    ['403', erroApi(403, 'Você não tem permissão para esta ação.')],
    ['404', erroApi(404, 'Oportunidade não encontrada.')],
  ])('RF-14 / CA-3, CA-5: com o %s, a mensagem da API aparece num Alert dentro da janela, só com "Fechar"', async (_caso, erro) => {
    oportunidadeService.remover.mockRejectedValue(erro);
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirRemocao(user, CURSO.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(erro.message);
    expect(within(janela).getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    expect(within(janela).queryByRole('button', { name: 'Remover oportunidade' })).not.toBeInTheDocument();
  });

  it('RF-14 / CA-5: ao fechar a janela depois do 404, a lista é recarregada', async () => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValueOnce(pagina([CURSO])).mockResolvedValue(pagina([]));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.remover.mockRejectedValue(erroApi(404, 'Oportunidade não encontrada.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CURSO.titulo);

    const janela = await abrirRemocao(user, CURSO.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));
    await user.click(await within(janela).findByRole('button', { name: 'Fechar' }));

    await waitFor(() => expect(organizacaoService.listarMinhasOportunidades).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(VAZIA)).toBeInTheDocument();
  });

  it.each([
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RNF-10 / CA-16: com %s, um Alert dentro da janela avisa que não se sabe se a remoção foi gravada', async (_caso, erro) => {
    oportunidadeService.remover.mockRejectedValue(erro);
    const user = userEvent.setup();
    await aberta([CURSO]);

    const janela = await abrirRemocao(user, CURSO.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    const alerta = await within(janela).findByRole('alert');
    expect(alerta.textContent).not.toBe('');
    expect(screen.getAllByRole('alert').every((a) => janela.contains(a))).toBe(true);
    expect(screen.queryByText(REMOVIDA(CURSO.titulo))).not.toBeInTheDocument();
  });
});

describe('MinhasOportunidadesPage, /gate da fatia 4 (RF-12 / CA-3, CA-6)', () => {
  it('RF-12 / CA-6: organização PENDENTE, recém-cadastrada e sem oportunidades, vê "está em análise" com o link, sem "Veja o motivo"', async () => {
    await aberta([], { status: 'PENDENTE' });

    const trecho = await screen.findByText(contem(EM_ANALISE.split(' Minha organização')[0]));
    const aviso = trecho.closest('[role="alert"], [role="status"]') ?? trecho;
    expect(textoDe(aviso)).toContain(EM_ANALISE);
    expect(within(aviso).getByRole('link', { name: 'Minha organização' })).toHaveAttribute('href', '/minha-organizacao');
    expect(textoDe(document.body)).not.toContain('Veja o motivo');
    expect(screen.getByText(VAZIA)).toBeInTheDocument();
  });

  it('RF-12 / CA-3: a removida pelo ADMIN tem o selo "Removida" em texto no lugar de Aberta ou Encerrada, sem prazo nem vagas, e o aviso fixo dentro do cartão', async () => {
    await aberta([REMOVIDA_PELO_ADMIN, CURSO]);

    const item = screen.getByText(REMOVIDA_PELO_ADMIN.titulo).closest('li');
    expect(within(item).getByText('Removida')).toBeInTheDocument();
    expect(textoDe(item)).not.toMatch(/Aberta|Encerrada/);
    expect(textoDe(item)).not.toMatch(/Prazo para se inscrever|vagas? no total/);
    expect(textoDe(item)).not.toContain('31/12/2026');
    // aviso fixo (RNF-10 / CA-15, "Fixos"): um Alert, não um aviso passageiro com "Fechar aviso"
    const aviso = within(item).getByText(contem('Removida pelo administrador em 01/12/2026.'));
    expect(aviso.closest('[role="alert"], [role="status"]')).not.toBeNull();
    expect(item.contains(aviso.closest('[role="alert"], [role="status"]'))).toBe(true);
    expect(within(item).queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
    // o cartão ao lado continua com a situação, o prazo e as vagas
    expect(textoDe(screen.getByText(CURSO.titulo).closest('li'))).toMatch(/Aberta[\s\S]*31\/12\/2026[\s\S]*30 vagas no total/);
  });
});

// /gate da fatia 4, rodada 1 (B1): o aviso do resultado fica junto do cartão que recebe o foco, e a tela rola até o conjunto
describe('MinhasOportunidadesPage, aviso no campo de visão (RNF-10 / CA-15; RF-11 / CA-17, RF-13 / CA-10, RF-14 / CA-7)', () => {
  const original = Element.prototype.scrollIntoView;
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
  });

  const itemDe = (titulo) => screen.getByText(titulo).closest('li');
  // houve rolagem até um elemento que tem o aviso e o cartão em foco, e nenhum dos `outros` (o resto da lista, o título da página)
  const rolouAteOConjunto = (aviso, focado, outros) =>
    Element.prototype.scrollIntoView.mock.contexts.some((alvo) => alvo.contains(aviso) && alvo.contains(focado) && outros.every((outro) => !alvo.contains(outro)));
  const juntoDoFocado = (aviso, focado) => focado.contains(aviso) || segue(aviso, focado);

  it('RF-11 / CA-17, RNF-10 / CA-15: depois de publicar, a tela rola até o cartão novo junto com o aviso "publicada."', async () => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValue(pagina([CURSO, OFICINA]));
    renderizar({ pathname: '/minhas-oportunidades', state: { mensagem: PUBLICADA(CURSO.titulo), oportunidadeId: 11 } });

    const aviso = await screen.findByText(PUBLICADA(CURSO.titulo));
    const curso = itemDe(CURSO.titulo);
    await waitFor(() => expect(curso === document.activeElement || curso.contains(document.activeElement)).toBe(true));
    const focado = document.activeElement;
    expect(juntoDoFocado(aviso, focado)).toBe(true);
    await waitFor(() => expect(rolouAteOConjunto(aviso, focado, [itemDe(OFICINA.titulo), screen.getByRole('heading', { level: 1 })])).toBe(true));
  });

  it('RF-13 / CA-10, RNF-10 / CA-15: depois de salvar, a tela rola até o cartão editado junto com "Alterações salvas."', async () => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValue(pagina([CURSO, OFICINA]));
    renderizar({ pathname: '/minhas-oportunidades', state: { mensagem: SALVAS, oportunidadeId: 12 } });

    const aviso = await screen.findByText(SALVAS);
    const oficina = itemDe(OFICINA.titulo);
    await waitFor(() => expect(oficina === document.activeElement || oficina.contains(document.activeElement)).toBe(true));
    const focado = document.activeElement;
    expect(juntoDoFocado(aviso, focado)).toBe(true);
    await waitFor(() => expect(rolouAteOConjunto(aviso, focado, [itemDe(CURSO.titulo), screen.getByRole('heading', { level: 1 })])).toBe(true));
  });

  it('RF-14 / CA-7, RNF-10 / CA-15: depois de remover do meio da lista, o aviso fica dentro ou logo antes do cartão que recebe o foco, não depois do anterior, e a tela rola até os dois', async () => {
    const [a, b, c] = [minha(1, { titulo: 'Primeira' }), minha(2, { titulo: 'Segunda' }), minha(3, { titulo: 'Terceira' })];
    organizacaoService.listarMinhasOportunidades.mockResolvedValueOnce(pagina([a, b, c])).mockResolvedValue(pagina([a, c]));
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Segunda');

    const janela = await abrirRemocao(user, 'Segunda');
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    const aviso = await screen.findByText(REMOVIDA('Segunda'));
    const terceira = itemDe('Terceira');
    await waitFor(() => expect(terceira === document.activeElement || terceira.contains(document.activeElement)).toBe(true));
    const focado = document.activeElement;
    expect(itemDe('Primeira').contains(aviso)).toBe(false);
    expect(juntoDoFocado(aviso, focado)).toBe(true);
    await waitFor(() => expect(rolouAteOConjunto(aviso, focado, [itemDe('Primeira')])).toBe(true));
  });

  it('RF-14 / CA-7, RNF-10 / CA-15: removendo a única da página 2, a tela rola até o último cartão da página 1 junto com o aviso', async () => {
    const vinte = Array.from({ length: 20 }, (_, i) => minha(100 - i));
    const unica = minha(1, { titulo: 'Única da página 2' });
    let removida = false;
    organizacaoService.listarMinhasOportunidades.mockImplementation(async ({ page = 0 } = {}) => {
      if (!removida) return page === 1 ? pagina([unica], { numero: 1, totalPaginas: 2, totalElementos: 21 }) : pagina(vinte, { numero: 0, totalPaginas: 2, totalElementos: 21 });
      return page === 1 ? pagina([], { numero: 1, totalPaginas: 1, totalElementos: 20 }) : pagina(vinte, { numero: 0, totalPaginas: 1, totalElementos: 20 });
    });
    oportunidadeService.remover.mockImplementation(async () => {
      removida = true;
    });
    const user = userEvent.setup();
    renderizar('/minhas-oportunidades?pagina=2');
    await screen.findByText(unica.titulo);

    const janela = await abrirRemocao(user, unica.titulo);
    await user.click(within(janela).getByRole('button', { name: 'Remover oportunidade' }));

    const aviso = await screen.findByText(REMOVIDA(unica.titulo));
    const ultimo = itemDe('Oportunidade 81');
    await waitFor(() => expect(ultimo === document.activeElement || ultimo.contains(document.activeElement)).toBe(true));
    const focado = document.activeElement;
    expect(juntoDoFocado(aviso, focado)).toBe(true);
    await waitFor(() => expect(rolouAteOConjunto(aviso, focado, [itemDe('Oportunidade 82')])).toBe(true));
  });
});

// /gate da fatia 4, rodada 2 (B1): a 360 px o cartão é mais alto que a tela; com o aviso abaixo dele e a rolagem 'nearest' no item, o aviso
// ficava fora da tela. Forma exigida: o aviso de publicar e de salvar é o primeiro conteúdo do item (antes do cartão, como `avisoAntes` na
// remoção), e a rolagem é pedida no item com `block: 'start'`, de modo que o topo do que vai ao alto da tela é o do aviso.
describe('MinhasOportunidadesPage, aviso antes do cartão em foco (RNF-10 / CA-15; RF-11 / CA-17, RF-13 / CA-10)', () => {
  const original = Element.prototype.scrollIntoView;
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
  });

  const itemDe = (titulo) => screen.getByText(titulo).closest('li');
  // o item recebeu scrollIntoView({ block: 'start' }) e o primeiro elemento dele é o que tem o aviso
  const rolouComOAvisoNoTopo = (item, aviso) =>
    Element.prototype.scrollIntoView.mock.contexts.some(
      (alvo, i) => alvo === item && Element.prototype.scrollIntoView.mock.calls[i][0]?.block === 'start' && item.firstElementChild.contains(aviso),
    );

  it.each([
    ['publicar', PUBLICADA(CURSO.titulo), CURSO, OFICINA],
    ['salvar', SALVAS, OFICINA, CURSO],
  ])('RNF-10 / CA-15: depois de %s, o aviso fica dentro do item, antes do cartão em foco, e a rolagem leva o topo do aviso ao alto da tela', async (_acao, texto, alvo, outra) => {
    organizacaoService.listarMinhasOportunidades.mockResolvedValue(pagina([CURSO, OFICINA]));
    renderizar({ pathname: '/minhas-oportunidades', state: { mensagem: texto, oportunidadeId: alvo.id } });

    const aviso = await screen.findByText(texto);
    const item = itemDe(alvo.titulo);
    await waitFor(() => expect(item === document.activeElement || item.contains(document.activeElement)).toBe(true));
    expect(item.contains(aviso)).toBe(true);
    expect(segue(aviso, within(item).getByText(alvo.titulo))).toBe(true);
    expect(itemDe(outra.titulo).contains(aviso)).toBe(false);
    await waitFor(() => expect(rolouComOAvisoNoTopo(item, aviso)).toBe(true));
  });

  it('RNF-10 / CA-15, RF-13 / CA-10: depois de salvar na página 2, o aviso fica antes do cartão editado e a rolagem leva o topo do aviso ao alto da tela', async () => {
    const segunda = minha(80, { titulo: 'Oficina de currículo' });
    organizacaoService.listarMinhasOportunidades.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(page === 1 ? [segunda] : Array.from({ length: 20 }, (_, i) => minha(100 - i)), { numero: page, totalPaginas: 2, totalElementos: 21 }),
    );
    renderizar({ pathname: '/minhas-oportunidades', search: '?pagina=2', state: { mensagem: SALVAS, oportunidadeId: 80 } });

    const aviso = await screen.findByText(SALVAS);
    const item = itemDe(segunda.titulo);
    await waitFor(() => expect(item === document.activeElement || item.contains(document.activeElement)).toBe(true));
    expect(segue(aviso, within(item).getByText(segunda.titulo))).toBe(true);
    await waitFor(() => expect(rolouComOAvisoNoTopo(item, aviso)).toBe(true));
  });
});

describe('MinhasOportunidadesPage, lote de correções do /gate da fatia 5', () => {
  it('NBR 17225, RNF-02: o título de cada cartão é um h3 sob o h2 "Oportunidades" do título da lista', async () => {
    await aberta([CURSO, OFICINA]);

    const h2 = screen.getByRole('heading', { level: 2, name: 'Oportunidades' });
    const h3 = screen.getByRole('heading', { level: 3, name: CURSO.titulo });
    expect(segue(h2, h3)).toBe(true);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });
});

// cidade pela lista do IBGE (RF-12 / CA-7; UC-16): a marca cidadeForaDaLista vem pronta do servidor; o cartão só a mostra, como texto
describe('MinhasOportunidadesPage, cidade fora da lista do IBGE (RF-12 / CA-7)', () => {
  const FORA_DA_LISTA = 'Cidade fora da lista do IBGE.';
  const VEJA_EM_EDITAR = 'Veja os detalhes em Editar.';
  const ANTIGA = minha(21, { titulo: 'Oficina de currículo para jovens adultos', cidade: 'Recif', cidadeForaDaLista: true });
  const MUTIRAO = minha(22, { titulo: 'Mutirão de emissão de documentos', cidadeForaDaLista: false });

  it('RF-12 / CA-7: o cartão da oportunidade sinalizada mostra "Cidade fora da lista do IBGE." e, com "Editar", "Veja os detalhes em Editar."; o da que tem código, nada', async () => {
    await aberta([ANTIGA, MUTIRAO]);

    const antiga = textoDe(cartao(ANTIGA.titulo));
    expect(antiga).toContain(FORA_DA_LISTA);
    expect(antiga).toContain(VEJA_EM_EDITAR);
    expect(acoes(ANTIGA.titulo, 'Editar')).toHaveLength(1);
    expect(textoDe(cartao(MUTIRAO.titulo))).not.toContain(FORA_DA_LISTA);
    expect(textoDe(cartao(MUTIRAO.titulo))).not.toContain(VEJA_EM_EDITAR);
  });

  // /gate, rodada 1: o aviso fica junto do dado que ele explica, logo depois da linha "Cidade" (critério 1)
  it('RF-12 / CA-7: no cartão, o aviso "Cidade fora da lista do IBGE." fica logo depois da linha "Cidade", antes da linha seguinte', async () => {
    await aberta([ANTIGA, MUTIRAO]);

    const doCartao = within(cartao(ANTIGA.titulo));
    const aviso = doCartao.getByText(contem(FORA_DA_LISTA));
    const termos = doCartao.getAllByRole('term');
    const indiceDaCidade = termos.findIndex((termo) => termo.textContent === 'Cidade');
    expect(segue(termos[indiceDaCidade], aviso)).toBe(true);
    expect(segue(aviso, termos[indiceDaCidade + 1])).toBe(true);
  });

  it.each(['PENDENTE', 'REJEITADA'])('RF-12 / CA-7: organização %s, sem "Editar" no cartão, vê o aviso sem "Veja os detalhes em Editar."', async (status) => {
    await aberta([ANTIGA], { status });

    const antiga = textoDe(cartao(ANTIGA.titulo));
    expect(antiga).toContain(FORA_DA_LISTA);
    expect(antiga).not.toContain(VEJA_EM_EDITAR);
  });

  it('RF-12 / CA-7: o cartão da oportunidade removida pelo ADMIN não mostra o aviso, mesmo sinalizada', async () => {
    await aberta([{ ...REMOVIDA_PELO_ADMIN, cidade: 'Recif', cidadeForaDaLista: true }]);

    expect(textoDe(cartao(REMOVIDA_PELO_ADMIN.titulo))).not.toContain(FORA_DA_LISTA);
  });

  it('RF-12 / CA-7: sem o campo cidadeForaDaLista, o cartão não mostra o aviso, e nenhum texto diz que a cidade foi verificada', async () => {
    await aberta([CURSO, ANTIGA]);

    expect(textoDe(cartao(CURSO.titulo))).not.toContain(FORA_DA_LISTA);
    expect(textoDe(document.body)).not.toMatch(/verificad/i);
  });

  it('RF-15 / CA-6: o cartão da oportunidade ONLINE sem cidade mostra "Online", sem "null" nem a UF', async () => {
    const online = minha(23, { titulo: 'Curso online de planilhas', modalidade: 'ONLINE', cidade: null, local: null, cidadeForaDaLista: false });
    await aberta([online]);

    const texto = textoDe(cartao(online.titulo));
    expect(texto).toContain('Online');
    expect(texto).not.toMatch(/null|undefined|\bPE\b/);
  });
});
