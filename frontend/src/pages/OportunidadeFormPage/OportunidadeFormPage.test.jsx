import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const organizacaoService = vi.hoisted(() => ({ buscarMinha: vi.fn(), listarMinhasOportunidades: vi.fn() }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
const categoriaService = vi.hoisted(() => ({ listar: vi.fn(), criar: vi.fn(), atualizar: vi.fn(), remover: vi.fn() }));
vi.mock('../../services/categoriaService', () => ({ default: categoriaService, ...categoriaService }));
const oportunidadeService = vi.hoisted(() => ({
  buscar: vi.fn(),
  detalhar: vi.fn(),
  criar: vi.fn(),
  atualizar: vi.fn(),
  remover: vi.fn(),
}));
vi.mock('../../services/oportunidadeService', () => ({ default: oportunidadeService, ...oportunidadeService }));
// fatia 5 (UC-17, UC-19): na edição, a tela lê vagasPreenchidas da lista de inscritos, que só a dona acessa
const inscricaoService = vi.hoisted(() => ({
  criar: vi.fn(),
  listarMinhas: vi.fn(),
  atualizarMensagem: vi.fn(),
  cancelar: vi.fn(),
  listarPorOportunidade: vi.fn(),
  alterarStatus: vi.fn(),
}));
vi.mock('../../services/inscricaoService', () => ({ default: inscricaoService, ...inscricaoService }));
// cidade pela lista do IBGE (UC-15, UC-17): o CampoDeCidade pede a lista da UF a municipioService.listarPorUf; aqui, recortes das listas
const municipioService = vi.hoisted(() => ({ listarPorUf: vi.fn() }));
vi.mock('../../services/municipioService', () => ({ default: municipioService, ...municipioService }));
const MUNICIPIOS = {
  PE: [
    { codigo: 2611606, nome: 'Recife' },
    { codigo: 2609600, nome: 'Olinda' },
  ],
  SP: [
    { codigo: 3550308, nome: 'São Paulo' },
    { codigo: 3515103, nome: 'Embu-Guaçu' },
    { codigo: 3545803, nome: "Santa Bárbara d'Oeste" },
  ],
};
// a sessão guarda um rascunho só em memória (RF-06 / CA-8): aqui, um objeto simples com guardar e retomar uma vez
const sessao = vi.hoisted(() => ({
  usuario: { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' },
  carregando: false,
  temRascunho: false,
  rascunho: null,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import MinhasOportunidadesPage from '../MinhasOportunidadesPage/MinhasOportunidadesPage';
import OportunidadeFormPage from './OportunidadeFormPage';

// textos de docs/02-requisitos.md (RF-10, RF-11, RF-13, RNF-10) e de UC-15 e UC-17, "Na tela"
const AVISO_EDITAL =
  'Publique apenas oportunidades gratuitas, para pessoas com 18 anos ou mais. Oportunidades de saúde, esporte ou religião não são aceitas e serão removidas.';
const EM_ANALISE =
  'Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado em Minha organização: não enviamos aviso por e-mail.';
const NAO_APROVADA = 'Sua organização não foi aprovada. Veja o motivo em Minha organização, corrija os dados e salve para pedir uma nova análise.';
const NAO_APROVADA_403 = 'Sua organização ainda não foi aprovada para publicar.';
const DICA_PESSOAS = 'Este texto aparece para todas as pessoas. Não escreva telefone nem endereço de uma pessoa.';
// cidade pela lista do IBGE (RF-11 / CA-7 e CA-19): a dica da modalidade passa a falar também da cidade
const DICA_ONLINE = 'Para oportunidades online, não é preciso informar o endereço nem a cidade.';
const INFORME_TITULO = 'Informe o título.';
const TITULO_SEM_LETRA = 'Escreva o título com pelo menos uma letra.';
// RF-11 / CA-11 revisto na cidade pela lista do IBGE: a mensagem dos caracteres deixa de existir, e fica a da lista
const CIDADE_SIMBOLOS = 'O nome da cidade só pode ter letras, espaço, hífen e apóstrofo. Apague números e outros símbolos.';
const ESCOLHA_DA_LISTA = 'Escolha uma cidade da lista.';
// /gate da cidade pelo IBGE, rodada 1: sem nenhuma sugestão, o erro ao sair do campo e no envio é a mensagem de bairros e distritos
const NENHUMA =
  'Nenhuma cidade com esse nome nesse estado. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília.';
const NAO_E_DE = 'Essa cidade não fica nesse estado. Escolha uma cidade da lista.';
const INFORME_LOCAL = 'Informe o endereço onde a oportunidade acontece.';
const INICIO_PASSOU = 'Essa data já passou. Escolha uma data e um horário a partir de agora.';
const INFORME_PRAZO = 'Informe o prazo de inscrição.';
const INFORME_HORA = 'Informe a hora e o minuto.';
const HORA_INVALIDA = 'Informe um horário válido, como 14:30.';
const ANO_CURTO = 'Informe o ano com 4 números, como 2027.';
const PRAZO_TETO = 'O prazo pode ser de até um ano a partir de hoje. Escolha uma data até 01/12/2027.';
const INICIO_TETO = 'O início pode ser em até um ano a partir de hoje. Escolha uma data até 01/12/2027.';
const TITULO_REPETIDO = (titulo) => `Sua organização já tem a oportunidade "${titulo}". Mude o título ou edite a que já existe.`;
const CATEGORIA_REMOVIDA = 'A categoria escolhida foi removida. Escolha outra.';
const VAGAS_ACEITAS = 'O número de vagas não pode ser menor que o de inscrições aceitas.';
const SEM_CONFIRMACAO_CRIAR = 'Não sabemos se a oportunidade foi publicada. Confira em Minhas oportunidades antes de enviar de novo.';
const SEM_CONFIRMACAO_EDITAR = 'Não sabemos se as alterações foram salvas. Confira em Minhas oportunidades antes de enviar de novo.';
const PUBLICADA = (titulo) => `Oportunidade "${titulo}" publicada.`;
const SALVAS = 'Alterações salvas.';
const NAO_ENCONTRADA = 'Oportunidade não encontrada.';
const MANTIVEMOS = 'Mantivemos o que você tinha preenchido. Confira e envie de novo.';
const MSG_HTTP = 'Endereços com http:// não são aceitos. Use um que comece com https://.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const SAIR_SEM_SALVAR = /Sair sem salvar\?\s*O que você preencheu será perdido\./;

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ');

// dados fictícios: a publicação de RF-11 / CA-1, com o relógio da tela em 2026-12-01 às 10:00
const INCLUSAO = { id: 4, nome: 'Inclusão digital' };
const EDUCACAO = { id: 7, nome: 'Educação financeira' };
const CATEGORIAS = [EDUCACAO, INCLUSAO];
const TITULO = 'Curso gratuito de informática básica';
const DESCRICAO = 'Aulas de computador para quem nunca usou, com apostila gratuita.'; // 60+ caracteres
const LOCAL = 'Rua da Aurora, 100 — Boa Vista';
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
const CRIADA = {
  id: 11,
  titulo: TITULO,
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Inclusão digital',
  publicoPrioritario: 'PESSOAS_50_MAIS',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: LOCAL,
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
};
const DETALHE = {
  ...CRIADA,
  descricao: DESCRICAO,
  link: null,
  organizacaoDescricao: 'Oficinas gratuitas de documentação e renda.',
  categoriaId: 4,
  criadaEm: '2026-11-28T09:00:00',
  editadaEm: null,
};

const rotulo = (texto) => new RegExp(`^${texto}`);
const campo = {
  titulo: () => screen.getByRole('textbox', { name: rotulo('Título') }),
  descricao: () => screen.getByRole('textbox', { name: rotulo('Descrição') }),
  // cidade pela lista do IBGE (RF-11 / CA-18): a cidade é um combobox, e a UF, o select "Estado (UF)", que vem antes dela
  cidade: () => screen.getByRole('combobox', { name: rotulo('Cidade') }),
  uf: () => screen.getByRole('combobox', { name: /^Estado \(UF\)/ }),
  local: () => screen.queryByRole('textbox', { name: rotulo('Local') }),
  vagas: () => screen.getByLabelText(rotulo('Vagas')),
  link: () => screen.getByLabelText(rotulo('Link')),
  categoria: () => screen.getByRole('combobox', { name: rotulo('Categoria') }),
};
const grupo = (legenda) => screen.getByRole('group', { name: rotulo(legenda) });
const parte = (legenda, nome) => within(grupo(legenda)).getByLabelText(rotulo(nome));
// o texto do botão de envio não está no contrato: o teste o acha pelo tipo
const enviar = () => screen.queryAllByRole('button').find((botao) => botao.type === 'submit');

// Modalidade, público, categoria e UF podem ser seletor ou grupo de opções: a regra é o valor escolhido
async function escolher(user, legenda, opcao) {
  const opcoes = screen.queryByRole('radiogroup', { name: rotulo(legenda) }) ?? screen.queryAllByRole('group', { name: rotulo(legenda) })[0];
  if (opcoes && within(opcoes).queryAllByRole('radio').length) return user.click(within(opcoes).getByRole('radio', { name: opcao }));
  return user.selectOptions(screen.getByRole('combobox', { name: rotulo(legenda) }), opcao);
}
async function escrever(user, elemento, texto) {
  await user.clear(elemento);
  if (texto) {
    await user.click(elemento);
    await user.paste(texto);
  }
}
async function data(user, legenda, { dia, mes, ano, hora, minuto }) {
  for (const [nome, valor] of [
    ['Dia', dia],
    ['Mês', mes],
    ['Ano', ano],
    ['Hora', hora],
    ['Minuto', minuto],
  ]) {
    if (valor === undefined) continue;
    const elemento = parte(legenda, nome);
    await user.clear(elemento);
    if (valor) await user.type(elemento, valor);
  }
}
const CA1 = {
  titulo: TITULO,
  descricao: DESCRICAO,
  categoria: 'Inclusão digital',
  publico: 'Pessoas com 50 anos ou mais',
  modalidade: 'Presencial',
  cidade: 'Recife',
  uf: 'PE',
  local: LOCAL,
  prazo: { dia: '31', mes: '12', ano: '2026' },
  inicio: { dia: '05', mes: '01', ano: '2027', hora: '14', minuto: '00' },
  vagas: '30',
};
async function preencher(user, extra = {}) {
  const v = { ...CA1, ...extra };
  await escrever(user, campo.titulo(), v.titulo);
  await escrever(user, campo.descricao(), v.descricao);
  await escolher(user, 'Categoria', v.categoria);
  await escolher(user, 'Público', v.publico);
  await escolher(user, 'Modalidade', v.modalidade);
  await escolher(user, 'Estado \\(UF\\)', v.uf);
  await escrever(user, campo.cidade(), v.cidade);
  if (campo.local()) await escrever(user, campo.local(), v.local);
  await data(user, 'Prazo', v.prazo);
  await data(user, 'Início', v.inicio);
  await escrever(user, campo.vagas(), v.vagas);
}

// a lista e outras telas, só para ver para onde o formulário leva e com que estado
function ListaFalsa() {
  const { state, search } = useLocation();
  return (
    <>
      <h1>Minhas oportunidades</h1>
      <p>Consulta: {search || 'nenhuma'}</p>
      <p>Mensagem: {state?.mensagem ?? 'nenhuma'}</p>
      <p>Oportunidade: {state?.oportunidadeId ?? 'nenhuma'}</p>
    </>
  );
}

let roteador;
function renderizar(entradas = ['/minhas-oportunidades/nova'], { listaDeVerdade = false } = {}) {
  roteador = createMemoryRouter(
    [
      { path: '/anterior', element: <h1>Tela anterior</h1> },
      { path: '/minhas-oportunidades', element: listaDeVerdade ? <MinhasOportunidadesPage /> : <ListaFalsa /> },
      { path: '/minhas-oportunidades/nova', element: <OportunidadeFormPage /> },
      { path: '/minhas-oportunidades/:id/editar', element: <OportunidadeFormPage /> },
      { path: '/minha-organizacao', element: <h1>Minha organização</h1> },
    ],
    { initialEntries: entradas, initialIndex: entradas.length - 1 },
  );
  return render(<RouterProvider router={roteador} />);
}

async function nova(status = 'APROVADA', entradas) {
  organizacaoService.buscarMinha.mockResolvedValue(organizacao(status));
  renderizar(entradas);
  if (status === 'APROVADA') {
    await waitFor(() => expect(within(campo.categoria()).getAllByRole('option').map((o) => o.textContent)).toContain('Inclusão digital'));
  }
}
async function edicao(detalhe = DETALHE) {
  organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
  oportunidadeService.detalhar.mockResolvedValue(detalhe);
  renderizar([`/minhas-oportunidades/${detalhe.id}/editar`]);
  await screen.findByDisplayValue(detalhe.titulo);
  await waitFor(() => expect(campo.categoria()).toHaveDisplayValue('Inclusão digital'));
}

// InscricoesOportunidadeResponse com size 1 (classes.md, "O que a fatia 5 acrescentou")
const inscricoesDa = (vagasPreenchidas) => ({ vagas: 30, vagasPreenchidas, inscricoes: { conteudo: [], pagina: 0, tamanho: 1, totalElementos: vagasPreenchidas, totalPaginas: vagasPreenchidas } });

const dadosEnviados = (mock) => mock.mock.calls.at(-1)?.at(-1);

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
  vi.setSystemTime(new Date(2026, 11, 1, 10, 0));
  categoriaService.listar.mockResolvedValue(CATEGORIAS);
  inscricaoService.listarPorOportunidade.mockResolvedValue(inscricoesDa(0));
  municipioService.listarPorUf.mockImplementation(async (uf) => {
    if (!MUNICIPIOS[uf]) throw erroApi(404, 'Ocorreu um erro inesperado. Tente de novo mais tarde.');
    return MUNICIPIOS[uf];
  });
  sessao.rascunho = null;
  sessao.guardarRascunho.mockImplementation((caminho, valores) => {
    sessao.rascunho = { caminho, valores };
  });
  sessao.retomarRascunho.mockImplementation((caminho) => {
    const guardado = sessao.rascunho;
    if (guardado?.caminho !== caminho) return null;
    sessao.rascunho = null;
    return guardado.valores;
  });
});

afterEach(() => vi.useRealTimers());

describe('OportunidadeFormPage, abertura (UC-15, UC-13, UC-09)', () => {
  it('RNF-10 / CA-8: enquanto o status da organização não chega, mostra "Carregando..." e nenhum campo', async () => {
    organizacaoService.buscarMinha.mockReturnValue(new Promise(() => {}));
    renderizar();

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: rotulo('Título') })).not.toBeInTheDocument();
  });

  it.each([
    ['PENDENTE', EM_ANALISE],
    ['REJEITADA', NAO_APROVADA],
  ])('RF-11 / CA-9: organização %s vê o aviso no lugar do formulário, sem nenhum campo, com "Minha organização" como link', async (status, texto) => {
    await nova(status);

    const aviso = await screen.findByText(contem(texto.split(' Minha organização')[0]));
    expect(textoDe(aviso.closest('p, div'))).toContain(texto);
    expect(screen.getByRole('link', { name: 'Minha organização' })).toHaveAttribute('href', '/minha-organizacao');
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    expect(enviar()).toBeUndefined();
  });

  it('RF-10 / CA-2, CA-4: a organização aprovada vê o aviso do edital, as categorias da API e só os sete públicos', async () => {
    await nova();

    expect(screen.getByText(AVISO_EDITAL)).toBeInTheDocument();
    expect(categoriaService.listar).toHaveBeenCalled();
    const publico = screen.queryByRole('combobox', { name: rotulo('Público') });
    const textos = publico
      ? within(publico).getAllByRole('option').map((o) => o.textContent).filter((t) => t && !/^Escolha|^Selecione/.test(t))
      : within(screen.getAllByRole('group', { name: rotulo('Público') })[0]).getAllByRole('radio').map((r) => r.labels[0].textContent);
    expect(textos.map((t) => t.trim())).toEqual(
      expect.arrayContaining([
        'Público geral',
        'Mulheres',
        'Pessoas com 50 anos ou mais',
        'Pessoas migrantes',
        'Pessoas desempregadas',
        'Pessoas de baixa renda',
        'Pessoas moradoras de periferia',
      ]),
    );
    expect(textos.filter((t) => t.trim())).toHaveLength(7);
  });

  it('RS-30, RF-11 / CA-15: o formulário de oportunidade mostra a dica sobre dados de pessoas junto da descrição e do local', async () => {
    const user = userEvent.setup();
    await nova();
    await escolher(user, 'Modalidade', 'Presencial');

    expect(campo.descricao()).toHaveAccessibleDescription(contem(DICA_PESSOAS));
    expect(campo.local()).toHaveAccessibleDescription(contem(DICA_PESSOAS));
  });

  it('RNF-10 / CA-9: título, descrição e local têm autocomplete="off"; vagas, teclado numérico; link, os atributos de endereço', async () => {
    const user = userEvent.setup();
    await nova();
    await escolher(user, 'Modalidade', 'Presencial');

    expect(campo.titulo()).toHaveAttribute('autocomplete', 'off');
    expect(campo.descricao()).toHaveAttribute('autocomplete', 'off');
    expect(campo.local()).toHaveAttribute('autocomplete', 'off');
    expect(campo.vagas()).toHaveAttribute('inputmode', 'numeric');
    expect(campo.link()).toHaveAttribute('type', 'url');
    expect(campo.link()).toHaveAttribute('inputmode', 'url');
    expect(campo.link()).toHaveAttribute('autocomplete', 'url');
  });

  it('RNF-10 / CA-11: o prazo é pedido em Dia, Mês e Ano, e o início em Dia, Mês, Ano, Hora e Minuto, sem o seletor nativo', async () => {
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    const { container } = renderizar();
    await screen.findByRole('group', { name: rotulo('Prazo') });

    for (const nome of ['Dia', 'Mês', 'Ano']) expect(parte('Prazo', nome)).toHaveAttribute('inputmode', 'numeric');
    for (const nome of ['Dia', 'Mês', 'Ano', 'Hora', 'Minuto']) expect(parte('Início', nome)).toHaveAttribute('inputmode', 'numeric');
    expect(within(grupo('Prazo')).queryByLabelText(rotulo('Hora'))).not.toBeInTheDocument();
    expect(container.querySelector('input[type="date"], input[type="datetime-local"], input[type="time"]')).toBeNull();
  });
});

describe('OportunidadeFormPage, publicar (UC-15; RF-11)', () => {
  it('RF-11 / CA-1, RNF-10 / CA-11: envia criar(dados) com os códigos, as datas montadas e o texto como foi digitado', async () => {
    oportunidadeService.criar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    await nova();

    await preencher(user, { titulo: `  ${TITULO} ` });
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
    const dados = dadosEnviados(oportunidadeService.criar);
    expect(dados).toEqual(
      expect.objectContaining({
        titulo: `  ${TITULO} `,
        descricao: DESCRICAO,
        publicoPrioritario: 'PESSOAS_50_MAIS',
        modalidade: 'PRESENCIAL',
        cidade: 'Recife',
        uf: 'PE',
        local: LOCAL,
        prazo: '2026-12-31',
      }),
    );
    expect(Number(dados.categoriaId)).toBe(4);
    expect(Number(dados.vagas)).toBe(30);
    expect(dados.inicio).toMatch(/^2027-01-05T14:00(:00)?$/);
    expect(dados).not.toHaveProperty('organizacaoId');
  });

  it('RF-11 / CA-17: depois de publicar, vai a Minhas oportunidades, página 1, com o aviso e o id da nova no estado da navegação', async () => {
    oportunidadeService.criar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    expect(await screen.findByRole('heading', { name: 'Minhas oportunidades' })).toBeInTheDocument();
    expect(screen.getByText('Consulta: nenhuma')).toBeInTheDocument();
    expect(screen.getByText(`Mensagem: ${PUBLICADA(TITULO)}`)).toBeInTheDocument();
    expect(screen.getByText('Oportunidade: 11')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['vazio', '', INFORME_TITULO],
    ['só com espaços', '    ', INFORME_TITULO],
    ['sem letra', '12345', TITULO_SEM_LETRA],
  ])('RS-17, RF-11 / CA-10: título %s mostra o erro no campo e não chama a API', async (_caso, titulo, mensagem) => {
    const user = userEvent.setup();
    await nova();

    await preencher(user, { titulo });
    await user.click(enviar());

    await waitFor(() => expect(campo.titulo()).toHaveAccessibleDescription(contem(mensagem)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  // revisto na cidade pela lista do IBGE (RF-11 / CA-11) e no /gate, rodada 1: sem sugestão, a mensagem é a de bairros e distritos, como erro
  it.each(['Recife 2', '81 99999-0000', 'PIX: Recife'])('RF-11 / CA-11: cidade "%s" com PE, sem sugestão, mostra como erro a mensagem de bairros e distritos ao sair do campo e no envio, sem a mensagem antiga, e não chama a API', async (cidade) => {
    const user = userEvent.setup();
    await nova();

    await escolher(user, 'Estado \\(UF\\)', 'PE');
    await escrever(user, campo.cidade(), cidade);
    await user.tab();

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');

    await preencher(user, { cidade });
    await user.click(enviar());

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(CIDADE_SIMBOLOS));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it.each([
    ['Embu-Guaçu', 'Embu-Guaçu'],
    ["Santa Bárbara d'Oeste", "Santa Bárbara d'Oeste"],
    ['Santa Bárbara d’Oeste', "Santa Bárbara d'Oeste"],
  ])('RF-11 / CA-11: cidade "%s" com SP é aceita ao sair do campo, com o nome da lista', async (cidade, oficial) => {
    const user = userEvent.setup();
    await nova();

    await escolher(user, 'Estado \\(UF\\)', 'SP');
    await escrever(user, campo.cidade(), cidade);
    await user.tab();

    await waitFor(() => expect(campo.cidade()).toHaveValue(oficial));
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
    expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-11 / CA-7: o Local aparece com Presencial e Híbrida, some com Online e guarda o valor digitado enquanto o formulário está aberto', async () => {
    const user = userEvent.setup();
    await nova();

    expect(screen.getByText(DICA_ONLINE)).toBeInTheDocument();
    await escolher(user, 'Modalidade', 'Presencial');
    await escrever(user, campo.local(), LOCAL);
    await escolher(user, 'Modalidade', 'Online');
    expect(campo.local()).toBeNull();
    await escolher(user, 'Modalidade', 'Híbrida');
    expect(campo.local()).toHaveValue(LOCAL);
    await escolher(user, 'Modalidade', 'Presencial');
    expect(campo.local()).toHaveValue(LOCAL);
  });

  it('RF-11 / CA-7: com Online, o local digitado antes é descartado no envio', async () => {
    oportunidadeService.criar.mockResolvedValue({ ...CRIADA, modalidade: 'ONLINE', local: null });
    const user = userEvent.setup();
    await nova();

    await escolher(user, 'Modalidade', 'Presencial');
    await escrever(user, campo.local(), LOCAL);
    await preencher(user, { modalidade: 'Online' });
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
    const dados = dadosEnviados(oportunidadeService.criar);
    expect(dados.modalidade).toBe('ONLINE');
    expect(dados.local ?? null).toBeFalsy();
  });

  it.each(['Presencial', 'Híbrida'])('RS-17, RF-11 / CA-7: com %s e sem local, mostra a mensagem no campo e não chama a API', async (modalidade) => {
    const user = userEvent.setup();
    await nova();

    await preencher(user, { modalidade, local: '   ' });
    await user.click(enviar());

    await waitFor(() => expect(campo.local()).toHaveAccessibleDescription(contem(INFORME_LOCAL)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it('RS-17, RF-11 / CA-8: na publicação, início que já passou mostra a mensagem junto ao campo e não chama a API', async () => {
    const user = userEvent.setup();
    await nova();

    await preencher(user, { inicio: { dia: '01', mes: '12', ano: '2026', hora: '09', minuto: '00' } });
    await user.click(enviar());

    await waitFor(() => expect(parte('Início', 'Dia')).toHaveAccessibleDescription(contem(INICIO_PASSOU)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it('RF-11 / CA-8: início a partir de agora (01/12/2026 às 11:00) é aceito e enviado', async () => {
    oportunidadeService.criar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    await nova();

    await preencher(user, { prazo: { dia: '01', mes: '12', ano: '2026' }, inicio: { dia: '01', mes: '12', ano: '2026', hora: '11', minuto: '00' } });
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
    expect(dadosEnviados(oportunidadeService.criar).inicio).toMatch(/^2026-12-01T11:00(:00)?$/);
    expect(dadosEnviados(oportunidadeService.criar).prazo).toBe('2026-12-01');
  });

  it.each([
    ['o prazo vazio', { prazo: { dia: '', mes: '', ano: '' } }, 'Prazo', INFORME_PRAZO],
    ['a hora vazia', { inicio: { dia: '05', mes: '01', ano: '2027', hora: '', minuto: '' } }, 'Início', INFORME_HORA],
    ['a hora 25', { inicio: { dia: '05', mes: '01', ano: '2027', hora: '25', minuto: '00' } }, 'Início', HORA_INVALIDA],
    ['o ano com 2 números', { prazo: { dia: '31', mes: '12', ano: '27' } }, 'Prazo', ANO_CURTO],
  ])('RS-17, RNF-10 / CA-11: com %s, a mensagem aparece junto ao grupo e a API não é chamada', async (_caso, extra, legenda, mensagem) => {
    const user = userEvent.setup();
    await nova();

    await preencher(user, extra);
    await user.click(enviar());

    await waitFor(() => expect(parte(legenda, 'Dia')).toHaveAccessibleDescription(contem(mensagem)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it.each([
    ['prazo', { prazo: { dia: '02', mes: '12', ano: '2027' } }, 'Prazo', PRAZO_TETO],
    ['início', { inicio: { dia: '02', mes: '12', ano: '2027', hora: '00', minuto: '00' } }, 'Início', INICIO_TETO],
  ])('RS-17, RF-11 / CA-12: %s a mais de um ano é recusado na tela com a mesma mensagem do servidor', async (_caso, extra, legenda, mensagem) => {
    const user = userEvent.setup();
    await nova();

    await preencher(user, extra);
    await user.click(enviar());

    await waitFor(() => expect(parte(legenda, 'Dia')).toHaveAccessibleDescription(contem(mensagem)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it('RF-11 / CA-12: os limites do teto (prazo 01/12/2027 e início 01/12/2027 às 23:59) são aceitos', async () => {
    oportunidadeService.criar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    await nova();

    await preencher(user, { prazo: { dia: '01', mes: '12', ano: '2027' }, inicio: { dia: '01', mes: '12', ano: '2027', hora: '23', minuto: '59' } });
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
  });

  it('RF-11 / CA-12: a mensagem do 400 de prazo e de início aparece junto ao campo', async () => {
    oportunidadeService.criar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { prazo: PRAZO_TETO, inicio: INICIO_TETO }));
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    await waitFor(() => expect(parte('Prazo', 'Dia')).toHaveAccessibleDescription(contem(PRAZO_TETO)));
    expect(parte('Início', 'Dia')).toHaveAccessibleDescription(contem(INICIO_TETO));
  });

  it('RF-11 / CA-13, RS-20: o 409 do título aparece junto ao campo Título, com o título como texto', async () => {
    const gravado = '<b>Curso</b> gratuito de informática básica';
    oportunidadeService.criar.mockRejectedValue(erroApi(409, TITULO_REPETIDO(gravado)));
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    await waitFor(() => expect(campo.titulo()).toHaveAccessibleDescription(contem(TITULO_REPETIDO(gravado))));
    expect(document.body.querySelector('form b')).toBeNull();
  });

  it('RF-11 / CA-14: com o 400 da categoria, a lista é recarregada e a mensagem aparece junto ao campo', async () => {
    categoriaService.listar.mockResolvedValueOnce(CATEGORIAS).mockResolvedValue([INCLUSAO]);
    oportunidadeService.criar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { categoriaId: CATEGORIA_REMOVIDA }));
    const user = userEvent.setup();
    await nova();

    await preencher(user, { categoria: 'Educação financeira' });
    await user.click(enviar());

    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(campo.categoria()).toHaveAccessibleDescription(contem(CATEGORIA_REMOVIDA)));
    await waitFor(() => expect(within(campo.categoria()).queryByRole('option', { name: 'Educação financeira' })).not.toBeInTheDocument());
  });

  it('RF-11 / CA-2: com o 403 da organização não aprovada, mostra "Sua organização ainda não foi aprovada para publicar."', async () => {
    oportunidadeService.criar.mockRejectedValue(erroApi(403, NAO_APROVADA_403));
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    expect(await screen.findByText(NAO_APROVADA_403)).toBeInTheDocument();
  });

  it.each([
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RF-11 / CA-16: %s no envio mostra o aviso de publicação não confirmada e mantém os campos', async (_caso, erro) => {
    oportunidadeService.criar.mockRejectedValue(erro);
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    const aviso = await screen.findByText(contem(SEM_CONFIRMACAO_CRIAR.split(' Minhas oportunidades')[0]));
    const alerta = aviso.closest('[role="alert"]');
    expect(alerta).not.toBeNull();
    expect(textoDe(alerta)).toContain(SEM_CONFIRMACAO_CRIAR);
    expect(within(alerta).getByRole('link', { name: 'Minhas oportunidades' })).toHaveAttribute('href', '/minhas-oportunidades');
    await waitFor(() => expect(alerta === document.activeElement || alerta.contains(document.activeElement)).toBe(true));
    expect(screen.queryByText(MSG_REDE)).not.toBeInTheDocument();
    expect(enviar()).toBeEnabled();
    expect(campo.titulo()).toHaveValue(TITULO);
    expect(campo.cidade()).toHaveValue('Recife');
  });

  it('RNF-09 / CA-2: enquanto o envio não termina, o botão fica carregando e o clique duplo faz uma chamada só', async () => {
    const envio = pendente();
    oportunidadeService.criar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    const botao = enviar();
    await user.dblClick(botao);

    await waitFor(() => expect(botao).toHaveAttribute('aria-busy', 'true'));
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    await user.click(botao);
    expect(oportunidadeService.criar).toHaveBeenCalledOnce();
    await act(async () => envio.resolver(CRIADA));
  });

  it('RF-11 / CA-5, RS-21: "exemplo.org/curso" vira "https://exemplo.org/curso" ao sair do campo e é enviado assim', async () => {
    oportunidadeService.criar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    await nova();

    await escrever(user, campo.link(), 'exemplo.org/curso');
    await user.tab();
    expect(campo.link()).toHaveValue('https://exemplo.org/curso');

    await preencher(user);
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
    expect(dadosEnviados(oportunidadeService.criar).link).toBe('https://exemplo.org/curso');
  });

  it('RF-11 / CA-5, RS-21: link com http:// mostra a mensagem no campo e não chama a API', async () => {
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await escrever(user, campo.link(), 'http://exemplo.org/curso');
    await user.click(enviar());

    await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(MSG_HTTP)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });
});

describe('OportunidadeFormPage, editar (UC-17; RF-13)', () => {
  it('RF-13: carrega a oportunidade com detalhar(id) e preenche os campos, inclusive as datas e a categoria', async () => {
    await edicao();

    expect(String(oportunidadeService.detalhar.mock.calls[0][0])).toBe('11');
    expect(campo.titulo()).toHaveValue(TITULO);
    expect(campo.descricao()).toHaveValue(DESCRICAO);
    expect(campo.cidade()).toHaveValue('Recife');
    expect(campo.local()).toHaveValue(LOCAL);
    expect(parte('Prazo', 'Dia')).toHaveValue('31');
    expect(parte('Prazo', 'Mês')).toHaveValue('12');
    expect(parte('Prazo', 'Ano')).toHaveValue('2026');
    expect(parte('Início', 'Hora')).toHaveValue('14');
    expect(parte('Início', 'Minuto')).toHaveValue('00');
    expect(screen.getByText(AVISO_EDITAL)).toBeInTheDocument();
  });

  it('RF-13 / CA-5: com o 404 ao carregar, mostra "Oportunidade não encontrada." com o link de volta a Minhas oportunidades', async () => {
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.detalhar.mockRejectedValue(erroApi(404, NAO_ENCONTRADA));
    renderizar(['/minhas-oportunidades/99/editar']);

    expect(await screen.findByText(NAO_ENCONTRADA)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Minhas oportunidades' })).toHaveAttribute('href', '/minhas-oportunidades');
    expect(screen.queryByRole('textbox', { name: rotulo('Título') })).not.toBeInTheDocument();
  });

  it('RF-13 / CA-1: salvar envia atualizar(id, dados) com os valores novos', async () => {
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, vagas: 40 });
    const user = userEvent.setup();
    await edicao();

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
    expect(String(oportunidadeService.atualizar.mock.calls[0][0])).toBe('11');
    expect(Number(dadosEnviados(oportunidadeService.atualizar).vagas)).toBe(40);
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it('RF-13, P-15: na edição, o início que já passou não é recusado pela tela', async () => {
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, vagas: 40 });
    const user = userEvent.setup();
    await edicao({ ...DETALHE, inicio: '2026-11-20T09:00:00' });

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
    expect(screen.queryByText(INICIO_PASSOU)).not.toBeInTheDocument();
    expect(dadosEnviados(oportunidadeService.atualizar).inicio).toMatch(/^2026-11-20T09:00(:00)?$/);
  });

  // 1ª rodada do /gate da Fase 7: o piso do início na edição é do servidor (a publicação); o 400 dele fica junto do grupo "Início"
  it('RF-13 / CA-14: na edição, o 400 com campos.inicio (início antes da publicação) aparece junto do grupo Início', async () => {
    const PISO = 'O início não pode ser antes da publicação da oportunidade, em 20/11/2026. Escolha uma data a partir desse dia.';
    oportunidadeService.atualizar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { inicio: PISO }));
    const user = userEvent.setup();
    await edicao({ ...DETALHE, criadaEm: '2026-11-20T09:00:00', inicio: '2026-11-19T09:00:00' });

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    await waitFor(() => expect(parte('Início', 'Dia')).toHaveAccessibleDescription(contem(PISO)));
    expect(within(grupo('Início')).getByText(contem(PISO))).toBeInTheDocument();
    expect(oportunidadeService.atualizar).toHaveBeenCalledOnce();
  });

  it('RF-11 / CA-13: na edição, o 409 que começa por "Sua organização já tem" aparece junto ao campo Título', async () => {
    oportunidadeService.atualizar.mockRejectedValue(erroApi(409, TITULO_REPETIDO('Oficina de currículo')));
    const user = userEvent.setup();
    await edicao();

    await escrever(user, campo.titulo(), 'Oficina de currículo');
    await user.click(enviar());

    await waitFor(() => expect(campo.titulo()).toHaveAccessibleDescription(contem(TITULO_REPETIDO('Oficina de currículo'))));
  });

  it('RF-13 / CA-4: o 409 das vagas aparece junto do botão de salvar, não no Título', async () => {
    oportunidadeService.atualizar.mockRejectedValue(erroApi(409, VAGAS_ACEITAS));
    const user = userEvent.setup();
    await edicao();

    await escrever(user, campo.vagas(), '2');
    await user.click(enviar());

    const mensagem = await screen.findByText(VAGAS_ACEITAS);
    expect(campo.titulo()).not.toHaveAccessibleDescription(contem(VAGAS_ACEITAS));
    // junto do botão: depois do último campo do formulário, no mesmo formulário do botão
    expect(Boolean(campo.vagas().compareDocumentPosition(mensagem) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(mensagem.closest('form')).toBe(enviar().closest('form'));
  });

  it('RF-11 / CA-16: na edição, a falha de rede mostra "Não sabemos se as alterações foram salvas." e mantém os campos', async () => {
    oportunidadeService.atualizar.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    await edicao();

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    const aviso = await screen.findByText(contem(SEM_CONFIRMACAO_EDITAR.split(' Minhas oportunidades')[0]));
    expect(textoDe(aviso.closest('[role="alert"]'))).toContain(SEM_CONFIRMACAO_EDITAR);
    expect(campo.vagas()).toHaveValue('40');
    expect(enviar()).toBeEnabled();
  });

  // Fase 7 (RNF-10 / CA-23; classes.md, OportunidadeFormPage): o aviso passa de Alert tipo="erro" a tipo="alerta" (data-icone="alerta")
  it('RNF-10 / CA-23: o aviso "Não sabemos se as alterações foram salvas." é do tipo alerta, com role alert e o ícone de alerta', async () => {
    oportunidadeService.atualizar.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    await edicao();

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    const aviso = await screen.findByText(contem(SEM_CONFIRMACAO_EDITAR.split(' Minhas oportunidades')[0]));
    const caixa = aviso.closest('[role="alert"]');
    expect(caixa).not.toBeNull();
    expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
  });

  it('RF-13 / CA-10: depois de salvar, volta à mesma página de Minhas oportunidades com Alterações salvas.', async () => {
    const editada = { ...DETALHE, id: 80, titulo: 'Oficina de currículo' };
    const vinte = Array.from({ length: 20 }, (_, i) => ({ ...CRIADA, id: 100 - i, titulo: `Oportunidade ${100 - i}`, removidaPeloAdminEm: null, motivoRemocao: null }));
    organizacaoService.listarMinhasOportunidades.mockImplementation(async ({ page = 0 } = {}) => ({
      conteudo: page === 1 ? [{ ...CRIADA, id: 80, titulo: 'Oficina de currículo', removidaPeloAdminEm: null, motivoRemocao: null }] : vinte,
      pagina: page,
      tamanho: 20,
      totalElementos: 21,
      totalPaginas: 2,
    }));
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.detalhar.mockResolvedValue(editada);
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, id: 80, titulo: 'Oficina de currículo', vagas: 40 });
    const user = userEvent.setup();
    renderizar(['/minhas-oportunidades?pagina=2'], { listaDeVerdade: true });
    await screen.findByText('Oficina de currículo');

    const item = screen.getByText('Oficina de currículo').closest('li, article');
    await user.click(within(item).getByRole('link', { name: /^Editar/ }));
    await screen.findByDisplayValue('Oficina de currículo');
    await waitFor(() => expect(campo.categoria()).toHaveDisplayValue('Inclusão digital'));
    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    expect(await screen.findByText(SALVAS)).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/minhas-oportunidades');
    expect(new URLSearchParams(roteador.state.location.search).get('pagina')).toBe('2');
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    const cartao = screen.getByText('Oficina de currículo').closest('li, article');
    await waitFor(() => expect(cartao === document.activeElement || cartao.contains(document.activeElement)).toBe(true));
  });

  it('RF-13 / CA-10: sem a página de origem, volta à página 1 com "Alterações salvas." no estado da navegação', async () => {
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, vagas: 40 });
    const user = userEvent.setup();
    await edicao();

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    expect(await screen.findByText(`Mensagem: ${SALVAS}`)).toBeInTheDocument();
    expect(screen.getByText('Consulta: nenhuma')).toBeInTheDocument();
    expect(screen.getByText('Oportunidade: 11')).toBeInTheDocument();
  });
});

describe('OportunidadeFormPage, sair e sessão vencida (RNF-10 / CA-7, RF-06 / CA-8)', () => {
  it('RNF-10 / CA-7: sem alteração, "Cancelar" volta à tela anterior direto', async () => {
    const user = userEvent.setup();
    await nova('APROVADA', ['/anterior', '/minhas-oportunidades/nova']);

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-7: com um campo alterado, "Cancelar" abre "Sair sem salvar?"; "Continuar preenchendo" mantém os valores e "Sair sem salvar" sai sem chamar a API', async () => {
    const user = userEvent.setup();
    await nova('APROVADA', ['/anterior', '/minhas-oportunidades/nova']);
    await escrever(user, campo.titulo(), TITULO);

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    let dialogo = await screen.findByRole('dialog');
    expect(dialogo).toHaveTextContent(SAIR_SEM_SALVAR);
    await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(campo.titulo()).toHaveValue(TITULO);

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    dialogo = await screen.findByRole('dialog');
    await user.click(within(dialogo).getByRole('button', { name: 'Sair sem salvar' }));

    expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it('RF-06 / CA-8: o 401 do envio guarda o que foi preenchido; de volta à tela, o formulário vem preenchido, sem enviar nada, com a mensagem', async () => {
    oportunidadeService.criar.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    await waitFor(() => expect(sessao.guardarRascunho).toHaveBeenCalledOnce());
    expect(sessao.guardarRascunho.mock.calls[0][0]).toBe('/minhas-oportunidades/nova');
    expect(JSON.stringify(sessao.guardarRascunho.mock.calls[0][1])).toContain(TITULO);

    // a ida ao login e a volta: a tela monta de novo, com a mesma conta
    cleanup();
    await nova();

    expect(await screen.findByText(MANTIVEMOS)).toBeInTheDocument();
    expect(campo.titulo()).toHaveValue(TITULO);
    expect(campo.cidade()).toHaveValue('Recife');
    expect(oportunidadeService.criar).toHaveBeenCalledOnce();
  });
});

// /gate da fatia 4, rodada 1
describe('OportunidadeFormPage, /gate da fatia 4 (RF-11 / CA-3, CA-9, CA-10, CA-11; RF-13 / CA-5; RNF-09 / CA-2; RNF-10 / CA-13)', () => {
  const VAGAS_FORA = 'O número de vagas deve ser de 1 a 9999.';
  const INFORME_CIDADE = 'Informe a cidade.';

  it('RF-11 / CA-3: o grupo de dia, mês e ano do prazo tem a legenda "Prazo para se inscrever", o mesmo texto do cartão', async () => {
    await nova();

    expect(screen.getByRole('group', { name: /^Prazo para se inscrever/ })).toBeInTheDocument();
  });

  it.each([
    ['PENDENTE', EM_ANALISE],
    ['REJEITADA', NAO_APROVADA],
  ])('RF-11 / CA-9: organização %s vê, abaixo do aviso, o link "Voltar para Minhas oportunidades" e não "Cancelar"', async (status, texto) => {
    const user = userEvent.setup();
    await nova(status, ['/anterior', '/minhas-oportunidades/nova']);
    const trecho = await screen.findByText(contem(texto.split(' Minha organização')[0]));

    const voltar = screen.getByRole('link', { name: 'Voltar para Minhas oportunidades' });
    expect(voltar).toHaveAttribute('href', '/minhas-oportunidades');
    expect(Boolean(trecho.compareDocumentPosition(voltar) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
    await user.click(voltar);
    expect(await screen.findByRole('heading', { name: 'Minhas oportunidades' })).toBeInTheDocument();
  });

  it('RNF-10 / CA-13, RF-11 / CA-4: com a mensagem das vagas na tela, colar "25 pessoas" deixa "25" no campo e a mensagem some', async () => {
    const user = userEvent.setup();
    await nova();
    await escrever(user, campo.vagas(), '0');
    await user.tab();
    await waitFor(() => expect(campo.vagas()).toHaveAccessibleDescription(contem(VAGAS_FORA)));

    await user.clear(campo.vagas());
    await user.paste('25 pessoas');

    expect(campo.vagas()).toHaveValue('25');
    await waitFor(() => expect(campo.vagas()).not.toHaveAccessibleDescription(contem(VAGAS_FORA)));
    expect(campo.vagas()).not.toHaveAccessibleDescription(contem('Informe o número de vagas.'));
    expect(campo.vagas()).not.toHaveAttribute('aria-invalid', 'true');
  });

  // RS-16: o servidor troca os espaços do Unicode por espaço e tira os invisíveis; a tela confere igual (normalizarTexto)
  it.each([
    ['título', 'titulo', 'Título', INFORME_TITULO],
    ['cidade', 'cidade', 'Cidade', INFORME_CIDADE],
  ])('RS-16, RS-17, RF-11 / CA-10, CA-11: %s só com U+00A0 e U+200B mostra a mensagem de vazio e não chama a API', async (_nome, chave, _rotulo, mensagem) => {
    const user = userEvent.setup();
    await nova();

    await preencher(user, { [chave]: '\u00A0\u200B\u00A0\u200B' });
    await user.click(enviar());

    await waitFor(() => expect(campo[chave]()).toHaveAccessibleDescription(contem(mensagem)));
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  // revisto na cidade pela lista do IBGE: a tela compara pela chave (sem acentos), então "São" decomposto (NFD) casa com São Paulo da lista e é
  // trocado pelo nome oficial ao sair do campo (RF-03 / CA-18); o servidor recebe o nome da lista
  it('RF-11 / CA-11, RF-03 / CA-18: cidade com marca combinante solta ("São Paulo" em NFD) e SP vira "São Paulo" da lista, e o envio leva o nome oficial', async () => {
    oportunidadeService.criar.mockResolvedValue({ ...CRIADA, cidade: 'São Paulo', uf: 'SP' });
    const user = userEvent.setup();
    await nova();

    await preencher(user, { cidade: 'Sa\u0303o Paulo', uf: 'SP' });
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
    expect(dadosEnviados(oportunidadeService.criar)).toEqual(expect.objectContaining({ cidade: 'São Paulo', uf: 'SP' }));
  });

  it('RNF-09 / CA-2: enquanto o envio não termina, "Cancelar" fica desabilitado', async () => {
    const envio = pendente();
    oportunidadeService.criar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await nova();

    await preencher(user);
    await user.click(enviar());

    await waitFor(() => expect(enviar()).toHaveAttribute('aria-busy', 'true'));
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    await act(async () => envio.resolver(CRIADA));
  });

  it.each(['abc', '12abc', '-1'])('RF-13 / CA-5: com o id "%s" na rota, não chama detalhar e mostra "Oportunidade não encontrada."', async (id) => {
    organizacaoService.buscarMinha.mockResolvedValue(organizacao('APROVADA'));
    oportunidadeService.detalhar.mockRejectedValue(erroApi(400, 'Requisição inválida.'));
    renderizar([`/minhas-oportunidades/${id}/editar`]);

    expect(await screen.findByText(NAO_ENCONTRADA)).toBeInTheDocument();
    expect(oportunidadeService.detalhar).not.toHaveBeenCalled();
    expect(screen.queryByRole('textbox', { name: rotulo('Título') })).not.toBeInTheDocument();
  });
});

// fatia 5, RF-13 / CA-8 (texto e tela revistos pelo item 4 de cenarios/fatia-5.md e pelo lote do /gate, B15 e item 9): local, cidade, UF,
// início e modalidade travados com inscrição aceita, cada grupo com a explicação junto dele
describe('OportunidadeFormPage, trava com inscrição aceita (UC-17, UC-19; RF-13 / CA-8, RS-48)', () => {
  const TRAVA =
    'Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga.';
  const EXPLICACAO = /inscriç(ão|ões) aceitas?/;
  // a explicação ligada ao campo por aria-describedby, e se ela fica junto do bloco do campo (o fieldset do grupo ou o bloco com o rótulo)
  const explicacaoDe = (elemento) =>
    (elemento.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .map((id) => id && document.getElementById(id))
      .find((alvo) => alvo && EXPLICACAO.test(alvo.textContent));
  const blocoDe = (elemento) => {
    const grupoDoCampo = elemento.closest('fieldset');
    if (grupoDoCampo) return grupoDoCampo;
    let bloco = elemento.parentElement;
    while (bloco && !(elemento.labels?.[0] && bloco.contains(elemento.labels[0]))) bloco = bloco.parentElement;
    return bloco;
  };
  const juntoDe = (elemento, explicacao) => {
    const bloco = blocoDe(elemento);
    return Boolean(bloco && explicacao && (bloco.contains(explicacao) || bloco.previousElementSibling === explicacao || bloco.nextElementSibling === explicacao));
  };
  const modalidade = () => screen.getByRole('combobox', { name: rotulo('Modalidade') });
  const partesDoInicio = () => ['Dia', 'Mês', 'Ano', 'Hora', 'Minuto'].map((nome) => parte('Início', nome));
  const descrito = (elemento) => {
    try {
      expect(elemento).toHaveAccessibleDescription(EXPLICACAO);
      return true;
    } catch {
      return false;
    }
  };

  async function edicaoCom(vagasPreenchidas) {
    inscricaoService.listarPorOportunidade.mockResolvedValue(inscricoesDa(vagasPreenchidas));
    await edicao();
    await waitFor(() => expect(inscricaoService.listarPorOportunidade).toHaveBeenCalled());
  }

  it('RF-13 / CA-8: na edição, pede listarPorOportunidade com size 1 e, com vagasPreenchidas maior que zero, local, início e modalidade abrem desativados, com a explicação, e o PUT leva os valores carregados', async () => {
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, vagas: 40 });
    const user = userEvent.setup();
    await edicaoCom(2);

    const parametros = inscricaoService.listarPorOportunidade.mock.calls[0][0];
    expect(String(parametros.oportunidadeId)).toBe('11');
    expect(parametros.size).toBe(1);
    await waitFor(() => expect(campo.local()).toBeDisabled());
    expect(modalidade()).toBeDisabled();
    partesDoInicio().forEach((elemento) => expect(elemento).toBeDisabled());
    expect(screen.getAllByText(contem(TRAVA)).length).toBeGreaterThan(0);
    expect(descrito(campo.local())).toBe(true);
    expect(descrito(modalidade())).toBe(true);
    expect(descrito(grupo('Início')) || partesDoInicio().every(descrito)).toBe(true);
    expect(campo.titulo()).toBeEnabled();
    expect(campo.vagas()).toBeEnabled();

    await escrever(user, campo.vagas(), '40');
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
    const dados = dadosEnviados(oportunidadeService.atualizar);
    expect(dados.local).toBe(LOCAL);
    expect(dados.modalidade).toBe('PRESENCIAL');
    expect(dados.inicio).toMatch(/^2027-01-05T14:00(:00)?$/);
    expect(Number(dados.vagas)).toBe(40);
  });

  it('RF-13 / CA-8, RS-48: com vagasPreenchidas maior que zero, Local, Cidade, UF, as cinco partes de Início e Modalidade abrem desativados, cada um ligado por aria-describedby a uma explicação junto dele', async () => {
    await edicaoCom(1);
    await waitFor(() => expect(campo.local()).toBeDisabled());

    const uf = campo.uf();
    for (const elemento of [campo.local(), campo.cidade(), uf, modalidade()]) {
      expect(elemento).toBeDisabled();
      expect(juntoDe(elemento, explicacaoDe(elemento))).toBe(true);
    }
    for (const elemento of partesDoInicio()) {
      expect(elemento).toBeDisabled();
      expect(juntoDe(grupo('Início'), explicacaoDe(elemento) ?? explicacaoDe(grupo('Início')))).toBe(true);
    }
    expect(campo.titulo()).toBeEnabled();
    expect(campo.vagas()).toBeEnabled();
  });

  it('RF-13 / CA-8: com vagasPreenchidas zero, os três campos ficam editáveis', async () => {
    await edicaoCom(0);
    await new Promise((r) => setTimeout(r, 30));

    expect(campo.local()).toBeEnabled();
    expect(modalidade()).toBeEnabled();
    partesDoInicio().forEach((elemento) => expect(elemento).toBeEnabled());
    expect(screen.queryByText(contem(TRAVA))).not.toBeInTheDocument();
  });

  it('RF-13 / CA-8: se a consulta das inscrições falha, os três campos ficam editáveis e nenhum erro aparece', async () => {
    inscricaoService.listarPorOportunidade.mockRejectedValue(erroApi(0, MSG_REDE));
    await edicao();
    await waitFor(() => expect(inscricaoService.listarPorOportunidade).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 30));

    expect(campo.local()).toBeEnabled();
    expect(modalidade()).toBeEnabled();
    partesDoInicio().forEach((elemento) => expect(elemento).toBeEnabled());
    expect(screen.queryByText(MSG_REDE)).not.toBeInTheDocument();
    expect(screen.queryByText(contem(TRAVA))).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RF-13 / CA-8: na publicação, a consulta das inscrições não é feita', async () => {
    await nova();
    await new Promise((r) => setTimeout(r, 30));

    expect(inscricaoService.listarPorOportunidade).not.toHaveBeenCalled();
  });

  it('RF-13 / CA-8: o 409 da trava aparece junto do botão de salvar', async () => {
    oportunidadeService.atualizar.mockRejectedValue(erroApi(409, TRAVA));
    const user = userEvent.setup();
    await edicaoCom(0);

    await escrever(user, campo.local(), 'Rua do Hospício, 200 — Boa Vista');
    await user.click(enviar());

    const mensagem = await screen.findByText(TRAVA);
    expect(campo.titulo()).not.toHaveAccessibleDescription(contem(TRAVA));
    expect(Boolean(campo.vagas().compareDocumentPosition(mensagem) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(mensagem.closest('form')).toBe(enviar().closest('form'));
  });
});

// cidade pela lista do IBGE (RF-11 / CA-18, CA-19; RF-13 / CA-11, CA-12; UC-15, UC-17, UC-19)
describe('OportunidadeFormPage, cidade pela lista do IBGE (RF-11 / CA-18, CA-19; RF-13 / CA-11, CA-12)', () => {
  const INFORME_CIDADE = 'Informe a cidade.';
  // /gate, rodada 1: junto do campo, só o fato, com ou sem a trava; o texto longo não aparece mais
  const AVISO_CAMPO = 'Cidade fora da lista do IBGE.';
  const AVISO_LONGO = 'Cidade fora da lista do IBGE. Escolha uma cidade da lista.';
  const FORA_DA_LISTA = 'Cidade fora da lista do IBGE.';
  // etapa acesso-e-ajuda (RF-13 / CA-13, P4 e item 7): a dica diz o que fazer, com e sem a trava
  const DICA_SEM_TRAVA = 'Cidade fora da lista do IBGE. Escolha a cidade na lista para atualizar.';
  // RF-13 / CA-13 revisto no gate da etapa (e3dd708): com a trava, o motivo (a nota curta) vem antes do caminho, no texto junto do campo
  const CAMINHO_DA_TRAVA = 'Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos.';
  const DICA_COM_TRAVA = `Cidade fora da lista do IBGE. Não pode mudar: esta oportunidade já tem inscrição aceita. ${CAMINHO_DA_TRAVA}`;
  const PARA_ATUALIZAR = 'Escolha a cidade na lista para atualizar.';
  const cidadeOpcional = () => screen.getByRole('combobox', { name: 'Cidade (opcional)' });
  const semCidade = (dados) => expect(dados.cidade || null).toBeNull();
  const ANTIGA = { ...DETALHE, cidade: 'Recif' };
  const ONLINE_SEM_CIDADE = { ...DETALHE, modalidade: 'ONLINE', local: null, cidade: null };

  describe('publicar', () => {
    it('RF-11 / CA-18: "Estado (UF)" vem antes de "Cidade", com o select nativo pelo nome e pela sigla', async () => {
      await nova();

      expect(campo.uf().tagName).toBe('SELECT');
      expect(Boolean(campo.uf().compareDocumentPosition(campo.cidade()) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
      expect(within(campo.uf()).getByRole('option', { name: 'Pernambuco (PE)' })).toHaveValue('PE');
      expect(within(campo.uf()).getByRole('option', { name: 'Mato Grosso do Sul (MS)' })).toHaveValue('MS');
    });

    it('RF-11 / CA-18, RS-12: "recife" com PE vira "Recife" ao sair do campo, e o corpo leva só cidade e uf, sem código nem marca', async () => {
      oportunidadeService.criar.mockResolvedValue(CRIADA);
      const user = userEvent.setup();
      await nova();

      await preencher(user, { cidade: 'recife' });
      await user.click(enviar());

      await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
      const dados = dadosEnviados(oportunidadeService.criar);
      expect(dados).toEqual(expect.objectContaining({ cidade: 'Recife', uf: 'PE' }));
      for (const campoDeMais of ['codigoIbge', 'codigo_ibge', 'municipio', 'cidadeForaDaLista', 'naLista']) expect(dados).not.toHaveProperty(campoDeMais);
    });

    it('RF-11 / CA-18, RS-17: "Ceilândia" com PE mostra como erro a mensagem de bairros e distritos junto do campo no envio, e a API não é chamada', async () => {
      const user = userEvent.setup();
      await nova();

      await preencher(user, { cidade: 'Ceilândia' });
      await user.click(enviar());

      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
      expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
      expect(oportunidadeService.criar).not.toHaveBeenCalled();
    });

    it('RS-57, RF-11 / CA-18: sem a lista (falha ao carregar), a tela envia o que foi digitado, e o 400 em campos.cidade aparece junto do campo', async () => {
      municipioService.listarPorUf.mockRejectedValue(erroApi(0, MSG_REDE));
      oportunidadeService.criar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { cidade: ESCOLHA_DA_LISTA }));
      const user = userEvent.setup();
      await nova();

      await preencher(user, { cidade: 'Recif' });
      await user.click(enviar());

      await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
      expect(dadosEnviados(oportunidadeService.criar)).toEqual(expect.objectContaining({ cidade: 'Recif', uf: 'PE' }));
      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA)));
    });

    it('RF-11 / CA-19: com "Online", o rótulo passa a "Cidade (opcional)", a dica fala da cidade e o campo continua na tela com o que foi escolhido; de volta a "Presencial", a cidade continua', async () => {
      const user = userEvent.setup();
      await nova();
      await escolher(user, 'Modalidade', 'Presencial');
      await escolher(user, 'Estado \\(UF\\)', 'PE');
      await escrever(user, campo.cidade(), 'Recife');

      await escolher(user, 'Modalidade', 'Online');

      expect(cidadeOpcional()).toHaveValue('Recife');
      expect(cidadeOpcional()).not.toHaveAttribute('aria-required', 'true');
      expect(screen.getByText(DICA_ONLINE)).toBeInTheDocument();

      await escolher(user, 'Modalidade', 'Presencial');

      expect(campo.cidade()).toHaveValue('Recife');
      expect(screen.queryByRole('combobox', { name: 'Cidade (opcional)' })).not.toBeInTheDocument();
    });

    it('RF-11 / CA-19: com "Online" e sem cidade, publica, e o corpo vai sem cidade e com a UF', async () => {
      oportunidadeService.criar.mockResolvedValue({ ...CRIADA, modalidade: 'ONLINE', local: null, cidade: null });
      const user = userEvent.setup();
      await nova();

      await preencher(user, { modalidade: 'Online', cidade: '' });
      await user.click(enviar());

      await waitFor(() => expect(oportunidadeService.criar).toHaveBeenCalledOnce());
      const dados = dadosEnviados(oportunidadeService.criar);
      semCidade(dados);
      expect(dados.uf).toBe('PE');
      expect(dados.modalidade).toBe('ONLINE');
    });

    it('RF-11 / CA-19: com "Online", a cidade informada continua conferida: "Recife 2" mostra o erro de bairros e distritos e não chama a API', async () => {
      const user = userEvent.setup();
      await nova();

      await preencher(user, { modalidade: 'Online', cidade: 'Recife 2' });
      await user.click(enviar());

      await waitFor(() => expect(cidadeOpcional()).toHaveAccessibleDescription(contem(NENHUMA)));
      expect(oportunidadeService.criar).not.toHaveBeenCalled();
    });

    it.each(['Presencial', 'Híbrida'])('RF-11 / CA-19: com "%s" e sem cidade, mostra "Informe a cidade." e não chama a API', async (modalidade) => {
      const user = userEvent.setup();
      await nova();

      await preencher(user, { modalidade, cidade: '' });
      await user.click(enviar());

      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(INFORME_CIDADE)));
      expect(oportunidadeService.criar).not.toHaveBeenCalled();
    });

    it('RF-11 / CA-19: depois de enviar sem cidade ("Informe a cidade."), escolher "Online" tira o erro da cidade na hora', async () => {
      const user = userEvent.setup();
      await nova();
      await preencher(user, { modalidade: 'Presencial', cidade: '' });
      await user.click(enviar());
      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(INFORME_CIDADE)));

      await escolher(user, 'Modalidade', 'Online');

      expect(cidadeOpcional()).not.toHaveAccessibleDescription(contem(INFORME_CIDADE));
      expect(cidadeOpcional()).not.toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('editar', () => {
    // RF-13 / CA-11 revisto na etapa acesso-e-ajuda (CA-13): a dica junto do campo passou de "Cidade fora da lista do IBGE." ao texto que diz o que fazer
    it('RF-13 / CA-11, CA-13: sinalizada e sem inscrição aceita, a cidade abre com o texto gravado e, desde a abertura, "Cidade fora da lista do IBGE. Escolha a cidade na lista para atualizar." junto do campo', async () => {
      inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(0), cidadeForaDaLista: true });
      await edicao(ANTIGA);

      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(DICA_SEM_TRAVA)));
      expect(document.body.textContent).not.toContain(CAMINHO_DA_TRAVA);
      expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
      expect(document.body.textContent).not.toContain(AVISO_LONGO);
      expect(campo.cidade()).toHaveValue('Recif');
      expect(campo.cidade()).toBeEnabled();
    });

    it('RF-13 / CA-11: sinalizada, sair sem mexer em nada não pergunta "Sair sem salvar?"', async () => {
      inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(0), cidadeForaDaLista: true });
      await edicao(ANTIGA);
      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(AVISO_CAMPO)));
      await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

      await act(() => roteador.navigate('/anterior'));

      expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
      expect(screen.queryByText(SAIR_SEM_SALVAR)).not.toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    // RF-13 / CA-11 revisto na etapa acesso-e-ajuda (CA-13) e no gate da etapa (e3dd708): com a trava, o texto junto do campo traz o motivo antes do caminho
    it('RF-13 / CA-11, CA-13, RS-48: sinalizada e com inscrição aceita, a cidade abre desativada, junto do campo aparece "Cidade fora da lista do IBGE. Não pode mudar: esta oportunidade já tem inscrição aceita. Para mudar, remova a oportunidade…", sem "Escolha a cidade na lista para atualizar.", e salvar só a descrição envia a cidade como estava', async () => {
      oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, cidade: 'Recif' });
      inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(1), cidadeForaDaLista: true });
      const user = userEvent.setup();
      await edicao(ANTIGA);
      await waitFor(() => expect(campo.cidade()).toBeDisabled());

      expect(campo.cidade()).toHaveAccessibleDescription(contem(DICA_COM_TRAVA));
      expect(document.body.textContent).not.toContain(AVISO_LONGO);
      expect(document.body.textContent).not.toContain(PARA_ATUALIZAR);

      await escrever(user, campo.descricao(), `${DESCRICAO} Traga um documento com foto.`);
      await user.click(enviar());

      await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
      expect(dadosEnviados(oportunidadeService.atualizar)).toEqual(expect.objectContaining({ cidade: 'Recif', uf: 'PE' }));
    });

    // RNF-10 / CA-20: dado antigo não barra o envio, então a dica é neutra. No Vitest o CSS Module vira "_nome_hash": as classes de alerta do
    // FormField são as de erro, aviso e balão
    const temClasseDeAlerta = (elemento) => elemento.className.split(/\s+/).some((classe) => /^_(erro|aviso|balao)_/.test(classe));
    function esperarNeutra(elemento) {
      expect(elemento.querySelector('svg')).toBeNull();
      expect(temClasseDeAlerta(elemento)).toBe(false);
      expect(elemento).not.toHaveTextContent('Erro:');
    }

    it('RNF-10 / CA-20, RF-13 / CA-13: sem trava, a dica da cidade fora da lista é neutra e ligada ao campo: sem ícone de alerta, sem a classe de alerta e sem aria-invalid', async () => {
      inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(0), cidadeForaDaLista: true });
      await edicao(ANTIGA);
      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(DICA_SEM_TRAVA)));
      await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

      const dica = campo
        .cidade()
        .getAttribute('aria-describedby')
        .split(' ')
        .map((id) => document.getElementById(id))
        .find((elemento) => elemento?.textContent.includes(DICA_SEM_TRAVA));
      esperarNeutra(dica);
      expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
      expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
    });

    it('RNF-10 / CA-20, RF-13 / CA-13: com a trava, a dica da cidade fora da lista também é neutra, e o campo desativado não fica inválido', async () => {
      inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(1), cidadeForaDaLista: true });
      await edicao(ANTIGA);
      await waitFor(() => expect(campo.cidade()).toBeDisabled());

      const [dica] = screen.getAllByText(contem(DICA_COM_TRAVA));
      esperarNeutra(dica);
      expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
    });

    it.each([
      ['a marca falsa', () => inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(0), cidadeForaDaLista: false })],
      ['a consulta das inscrições com falha', () => inscricaoService.listarPorOportunidade.mockRejectedValue(erroApi(0, MSG_REDE))],
    ])('RF-13 / CA-11: com %s, nenhum aviso de cidade fora da lista aparece', async (_caso, preparar) => {
      preparar();
      await edicao(ANTIGA);
      await waitFor(() => expect(inscricaoService.listarPorOportunidade).toHaveBeenCalled());
      await new Promise((r) => setTimeout(r, 30));

      expect(screen.queryByText(contem(FORA_DA_LISTA))).not.toBeInTheDocument();
    });

    it('RF-13 / CA-12: a ONLINE sem cidade abre com "Cidade (opcional)" vazia, sem "null", e salvar envia sem cidade', async () => {
      oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, modalidade: 'ONLINE', local: null, cidade: null, vagas: 40 });
      const user = userEvent.setup();
      await edicao(ONLINE_SEM_CIDADE);

      expect(cidadeOpcional()).toHaveValue('');
      await escrever(user, campo.vagas(), '40');
      await user.click(enviar());

      await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
      semCidade(dadosEnviados(oportunidadeService.atualizar));
      expect(dadosEnviados(oportunidadeService.atualizar).uf).toBe('PE');
    });

    it('RF-13 / CA-12: apagar a cidade de uma ONLINE com "Recife" e salvar envia sem cidade', async () => {
      oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, modalidade: 'ONLINE', local: null, cidade: null });
      const user = userEvent.setup();
      await edicao({ ...ONLINE_SEM_CIDADE, cidade: 'Recife' });

      await user.clear(cidadeOpcional());
      await user.click(enviar());

      await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
      semCidade(dadosEnviados(oportunidadeService.atualizar));
    });

    it('RF-13 / CA-12: a ONLINE sem cidade trocada para "Presencial", com o local e sem cidade, mostra "Informe a cidade." e não chama a API', async () => {
      const user = userEvent.setup();
      await edicao(ONLINE_SEM_CIDADE);

      await escolher(user, 'Modalidade', 'Presencial');
      await escrever(user, campo.local(), LOCAL);
      await user.click(enviar());

      await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(INFORME_CIDADE)));
      expect(oportunidadeService.atualizar).not.toHaveBeenCalled();
    });
  });
});

// decisão A (RF-13 / CA-11): sem inscrição aceita, a página só barra pelo naLista falso quando a cidade ou a UF mudaram em relação ao que foi
// carregado; o dado antigo sem mudança é enviado, e quem decide é o servidor
describe('OportunidadeFormPage, dado antigo sem mudança na edição (RF-13 / CA-11, decisão A)', () => {
  const ANTIGA = { ...DETALHE, cidade: 'Recif' };
  const NOVA_DESCRICAO = `${DESCRICAO} Traga um documento com foto.`;

  beforeEach(() => inscricaoService.listarPorOportunidade.mockResolvedValue({ ...inscricoesDa(0), cidadeForaDaLista: true }));

  it('RF-13 / CA-11: sinalizada com "Recif"/PE e sem inscrição aceita, salvar só a descrição envia "Recif" e PE, sem "Escolha uma cidade da lista."', async () => {
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, cidade: 'Recif' });
    const user = userEvent.setup();
    await edicao(ANTIGA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await escrever(user, campo.descricao(), NOVA_DESCRICAO);
    // o aviso do dado antigo (RF-13 / CA-11) continua junto do campo; o que não pode haver é erro, nem pelo atributo nem pelo texto
    expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
    await user.click(enviar());

    // depois de salvar, a tela volta a Minhas oportunidades (RF-13 / CA-10): o campo não existe mais, confere-se o corpo enviado
    await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
    expect(dadosEnviados(oportunidadeService.atualizar)).toEqual(expect.objectContaining({ cidade: 'Recif', uf: 'PE', descricao: NOVA_DESCRICAO }));
  });

  it('RF-13 / CA-11, RS-17: sinalizada e sem inscrição aceita, mudar a cidade para "Ceilândia" continua barrado com o erro de bairros e distritos, sem chamar a API', async () => {
    const user = userEvent.setup();
    await edicao(ANTIGA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await escrever(user, campo.cidade(), 'Ceilândia');
    await user.click(enviar());

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(oportunidadeService.atualizar).not.toHaveBeenCalled();
  });

  it('RF-13 / CA-11, RS-17: sinalizada, trocar a UF para SP mostra o erro da troca de estado e barra o envio; voltar para PE, o valor carregado, tira o erro do campo', async () => {
    const user = userEvent.setup();
    await edicao(ANTIGA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await escolher(user, 'Estado \\(UF\\)', 'SP');
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));
    await user.click(enviar());
    await waitFor(() => expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true'));
    expect(oportunidadeService.atualizar).not.toHaveBeenCalled();

    await escolher(user, 'Estado \\(UF\\)', 'PE');

    await waitFor(() => expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true'));
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(NAO_E_DE));
    expect(campo.cidade()).toHaveValue('Recif');
  });

  // critério 14: "mudou" se compara pela chave (sem acento, maiúscula, espaço nem pontuação), como o servidor
  it.each([
    ['com espaço no fim', 'Recif '],
    ['em maiúsculas', 'RECIF'],
  ])('RF-13 / CA-11: sinalizada com "Recif"/PE, a cidade redigitada %s ("%s") tem a mesma chave: salva sem erro', async (_caso, texto) => {
    oportunidadeService.atualizar.mockResolvedValue({ ...CRIADA, cidade: 'Recif' });
    const user = userEvent.setup();
    await edicao(ANTIGA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await user.clear(campo.cidade());
    await user.type(campo.cidade(), texto);
    await user.click(enviar());

    await waitFor(() => expect(oportunidadeService.atualizar).toHaveBeenCalledOnce());
    expect(dadosEnviados(oportunidadeService.atualizar)).toEqual(expect.objectContaining({ uf: 'PE' }));
  });
});

// Fase 6 (item 5 de cenarios/fase-6.md): resumo de erros no envio (RNF-10 / CA-21, CA-4; RS-17; UC-15, UC-17)
describe('OportunidadeFormPage, resumo de erros (Fase 6; RNF-10 / CA-21)', () => {
  const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
  const linksDoResumo = () => within(resumo()).getAllByRole('link').map((link) => link.textContent.trim());
  const depois = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

  it('RNF-10 / CA-21: título e vagas vazios não chamam a API e mostram "Corrija 2 campos para continuar." com o foco no aviso, no início do formulário', async () => {
    const user = userEvent.setup();
    await nova();
    await preencher(user, { titulo: '', vagas: '' });

    await user.click(enviar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Título', 'Vagas']);
    expect(enviar().closest('form')).toContainElement(resumo());
    expect(depois(resumo(), campo.titulo())).toBe(true);
    expect(oportunidadeService.criar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-21: com o formulário vazio, a contagem é o número de links, e os links das datas levam o foco ao "Dia" do prazo e do início', async () => {
    const user = userEvent.setup();
    await nova();

    await user.click(enviar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    const links = linksDoResumo();
    expect(resumo()).toHaveAccessibleName(`Corrija ${links.length} campos para continuar.`);
    expect(links).toEqual(expect.arrayContaining(['Título', 'Descrição', 'Prazo para se inscrever', 'Início', 'Vagas']));
    expect(links.indexOf('Título')).toBeLessThan(links.indexOf('Prazo para se inscrever'));
    expect(links.indexOf('Prazo para se inscrever')).toBeLessThan(links.indexOf('Início'));

    await user.click(within(resumo()).getByRole('link', { name: 'Prazo para se inscrever' }));
    expect(parte('Prazo', 'Dia')).toHaveFocus();
    expect(parte('Prazo', 'Dia')).toHaveAttribute('id', 'prazo-dia');

    await user.click(within(resumo()).getByRole('link', { name: 'Início' }));
    expect(parte('Início', 'Dia')).toHaveFocus();
    expect(parte('Início', 'Dia')).toHaveAttribute('id', 'inicio-dia');
    expect(roteador.state.location.pathname).toBe('/minhas-oportunidades/nova');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-21, CA-4: com um só campo com erro, não há resumo e o foco vai para o campo', async () => {
    const user = userEvent.setup();
    await nova();
    await preencher(user, { titulo: '' });

    await user.click(enviar());

    await waitFor(() => expect(campo.titulo()).toHaveFocus());
    expect(resumo()).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-21, RS-17: o 400 da API com campos em título e descrição entra no resumo; a chave sem campo na tela fica de fora', async () => {
    oportunidadeService.criar.mockRejectedValue(
      erroApi(400, 'Um ou mais campos estão inválidos.', {
        titulo: 'Mensagem do servidor sobre o título.',
        descricao: 'Mensagem do servidor sobre a descrição.',
        organizacaoId: 'Mensagem do servidor sobre um campo que a tela não tem.',
      }),
    );
    const user = userEvent.setup();
    await nova();
    await preencher(user);

    await user.click(enviar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Título', 'Descrição']);
    expect(campo.titulo()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o título.'));
    expect(resumo().textContent).not.toContain('organizacaoId');
  });
});
