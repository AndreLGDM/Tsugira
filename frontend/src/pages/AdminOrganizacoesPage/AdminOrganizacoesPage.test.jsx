import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation, useParams } from 'react-router';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// o código do backend, para conferir os textos que a tela compara (F7, 1ª rodada do /gate da fatia 6)
const BACKEND = '../backend/src/main/java'; // os testes rodam a partir de frontend/, como o do Toast.module.css

const organizacaoService = vi.hoisted(() => ({ listar: vi.fn(), aprovar: vi.fn(), rejeitar: vi.fn(), consultarAnalise: vi.fn() }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
// RF-08 / CA-30: a página não pode guardar rascunho no 401 da aprovação nem da rejeição; o teste vê o guardarRascunho
const sessao = vi.hoisted(() => ({
  usuario: { id: 9, nome: 'Carla Mendes', email: 'carla@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' },
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import AdminOrganizacoesPage from './AdminOrganizacoesPage';

const TITULO = 'Organizações';
const VAZIA_PENDENTE = 'Nenhuma organização esperando análise. Escolha outro status para ver as já analisadas.';
const VAZIA_TODOS = 'Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar.';
const VAZIA_COM_FILTRO = 'Nenhuma organização com esse status. Escolha outro status para ver as demais.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
// RF-08 / CA-9 (janela revista na fatia 4): uma única janela, que é a própria confirmação, com o motivo dentro dela
const TITULO_REJEITAR = (nome) => `Rejeitar a organização "${nome}"?`;
// texto ajustado no /gate da fatia 4 (critério 13) e na fatia 6 (RF-08 / CA-9): a REJEITADA não é mais aprovada direto (CA-34)
const TEXTO_REJEITAR =
  'A organização verá o motivo em Minha organização, e as oportunidades dela deixam de aparecer na busca. Elas só voltam se a organização corrigir os dados e for aprovada de novo.';
const MOTIVO_OBRIGATORIO = 'Informe o motivo da rejeição.';
const MOTIVO = 'Atuação fora do escopo da plataforma.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const APROVADA_MSG = 'Organização aprovada.';
const REJEITADA_MSG = 'Organização rejeitada.';
// aprovação com registro (RF-08 / CA-13, CA-14, CA-19; UC-26)
const CONFERENCIAS = [
  'Site ou rede social conferido',
  'Contato confirmado',
  'Descrição compatível com as categorias do Tsugira',
  'Não se apresenta como órgão público',
];
const MARQUE_UM = 'Marque pelo menos um item conferido.';
const ESCREVA_OBSERVACAO = 'Escreva uma observação sobre a aprovação.';
const TAMANHO_OBSERVACAO = 'A observação deve ter de 10 a 500 caracteres.';
const DICA_OBSERVACAO = 'De 10 a 500 caracteres. Fica no histórico da organização.';
const AVISO_DADOS_PESSOAIS =
  'Não escreva dados pessoais do responsável, como nome, e-mail, telefone ou documento: este registro continua guardado mesmo que a organização exclua a conta.';
const OBSERVACAO = 'Site e telefone conferidos com a coordenadora.';
const DADOS_MUDARAM = 'Os dados da organização mudaram. Confira de novo.';
const AVISO_DE_SAIDA = 'Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.';
const DICA_MOTIVO = 'A organização vai ler este motivo. Diga o que ela precisa corrigir, em linguagem simples.';
// fatia 6 (RF-08 / CA-25 revisto, CA-33 a CA-39; UC-25, UC-26, UC-27, UC-44)
const MOTIVO_ESCOPO = 'Atuação fora do escopo da plataforma.';
const VOLTA_PARA_ANALISE = 'Ela volta para análise se a organização corrigir os dados.';
const REJEITADA_ANTES = 'Rejeitada antes em 25/11/2026. Motivo: Atuação fora do escopo da plataforma.';
const JA_ANALISADA = 'Esta organização já foi analisada.';
const JA_ANALISADA_TELA = 'Esta organização já foi analisada. A lista foi atualizada.';
const VAZIA_CONTA_EXCLUIDA = 'Nenhuma organização com a conta excluída.';
const CAIXA_CNPJ = 'CNPJ conferido na Receita: ativo e com nome compatível';
const SEM_CNPJ = 'Esta organização não informou CNPJ.';
const SO_CNPJ = 'Marque pelo menos um item além do CNPJ.';
const CNPJ_REPETIDO =
  'Outra organização informou o mesmo CNPJ ou um da mesma empresa: Coletivo Travessia (Aprovada). Confira se não é uma imitação antes de aprovar.';
const CNPJ_JA_CONFERIDO = 'Este CNPJ já foi conferido para outra organização: Coletivo Travessia. Confira os dados antes de aprovar.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ');
const segue = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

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
const TRAVESSIA = organizacao(7, { nome: 'Coletivo Travessia', link: 'https://exemplo.org', criadoEm: '2026-12-31T09:30:00' });
const AURORA = organizacao(8, { nome: 'Associação Nova Aurora' });
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});
// UC-44: a consulta de análise devolve a organização atual, a versão, o e-mail do responsável e os nomes repetidos
const analise = (org = TRAVESSIA, extra = {}) => ({
  organizacao: { ...org, descricao: 'Oficinas gratuitas de documentação, orientação jurídica e renda para adultos.' },
  versao: 3,
  emailResponsavel: 'ana@exemplo.com',
  nomesRepetidos: [],
  ...extra,
});

// abaixo de 768 px, cartões; a partir daí, tabela (RF-08 / CA-12): o jsdom não aplica CSS, e a página pode ter as duas
// marcações no documento. Por isso os testes pegam o primeiro elemento de cada organização e nunca contam por linha.
const primeiro = (lista) => lista[0];
// textos de status fora do filtro (o <select> também tem "Pendente", "Aprovada" e "Rejeitada")
const statusNaLista = (texto) => screen.queryAllByText(texto).filter((elemento) => elemento.tagName !== 'OPTION');
const filtro = () => screen.getByLabelText(/^Status/);
const parametrosDoEndereco = () => new URLSearchParams(roteador.state.location.search);
// RF-08 / CA-27: o nome acessível de cada ação traz o nome da organização
const botoes = (rotulo, nome = 'Coletivo Travessia') => screen.queryAllByRole('button', { name: `${rotulo} ${nome}` });
const historicos = (nome = 'Coletivo Travessia') => screen.queryAllByRole('link', { name: `Ver histórico de ${nome}` });

// a tela do histórico, só para ver para onde "Ver histórico" leva e com que estado (UC-43)
function Historico() {
  const { id } = useParams();
  const { state } = useLocation();
  return (
    <>
      <h1>Histórico de decisões</h1>
      <p>Histórico da organização {id}</p>
      <p>Nome no estado: {state?.nome ?? 'nenhum'}</p>
      <p>Status no estado: {state?.status ?? 'nenhum'}</p>
    </>
  );
}

let roteador;
function renderizar(entrada = '/admin/organizacoes') {
  roteador = createMemoryRouter(
    [
      { path: '/admin/organizacoes', element: <AdminOrganizacoesPage /> },
      { path: '/admin/organizacoes/:id/historico', element: <Historico /> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

// RF-08: o ADMIN escolhe "Rejeitar", informa o motivo e envia
async function abrirRejeicao(user, nome = 'Coletivo Travessia') {
  await user.click(primeiro(await screen.findAllByRole('button', { name: `Rejeitar ${nome}` })));
  return primeiro(await screen.findAllByLabelText(/^Motivo da rejeição/));
}
async function rejeitarCom(user, motivo, nome = 'Coletivo Travessia') {
  const campoMotivo = await abrirRejeicao(user, nome);
  if (motivo) await user.type(campoMotivo, motivo);
  await user.click(primeiro(screen.getAllByRole('button', { name: /^Enviar rejeição/ })));
  return campoMotivo;
}

// RF-08 / CA-19: "Aprovar" abre a janela; ela consulta a análise (UC-44) antes de liberar o envio
async function abrirAprovacao(user, nome = 'Coletivo Travessia') {
  await user.click(primeiro(await screen.findAllByRole('button', { name: `Aprovar ${nome}` })));
  const janela = await screen.findByRole('dialog', { name: `Aprovar a organização '${nome}'` });
  await waitFor(() => expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled());
  return janela;
}
const caixa = (janela, texto) => within(janela).getByRole('checkbox', { name: texto });
const campoObservacao = (janela) => within(janela).getByRole('textbox', { name: /^Observação/ });
const grupo = (janela) => within(janela).getByRole('group', { name: /^O que você conferiu\?/ });
const enviarAprovacao = (user, janela) => user.click(within(janela).getByRole('button', { name: 'Aprovar' }));
async function preencherAprovacao(user, janela, { marcar = [CONFERENCIAS[0], CONFERENCIAS[1]], observacao = OBSERVACAO } = {}) {
  for (const texto of marcar) await user.click(caixa(janela, texto));
  if (observacao) await user.type(campoObservacao(janela), observacao);
}

// promessa segurada à mão: o teste decide quando a resposta chega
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
  organizacaoService.consultarAnalise.mockImplementation(async (id) => analise(id === 8 ? AURORA : TRAVESSIA));
});

describe('AdminOrganizacoesPage', () => {
  it('RNF-10 / CA-14: o título da aba é "Organizações · Tsugira"', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Organizações · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });

  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..."', async () => {
    organizacaoService.listar.mockReturnValue(new Promise(() => {}));
    renderizar();

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra a lista', async () => {
    organizacaoService.listar.mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar.')).mockResolvedValueOnce(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(primeiro(await screen.findAllByText('Coletivo Travessia'))).toBeInTheDocument();
    expect(organizacaoService.listar).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RF-08 / CA-1, RNF-10 / CA-5, CA-6: com o filtro PENDENTE no endereço, pede só as pendentes e mostra nome, descrição, cidade, UF, link, status e data de cadastro', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, organizacao(8)]));
    renderizar('/admin/organizacoes?status=PENDENTE');

    expect(primeiro(await screen.findAllByText('Coletivo Travessia'))).toBeInTheDocument();
    expect(primeiro(screen.getAllByText('Organização 8'))).toBeInTheDocument();
    expect(organizacaoService.listar).toHaveBeenCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 }));
    // o sort nunca vai do cliente (RS-26)
    expect(organizacaoService.listar.mock.calls[0][0]).not.toHaveProperty('sort');
    expect(filtro()).toHaveValue('PENDENTE');
    expect(primeiro(screen.getAllByText(contem('Oficinas gratuitas de documentação e renda.')))).toBeInTheDocument();
    expect(primeiro(screen.getAllByText(/Recife/))).toBeInTheDocument();
    expect(primeiro(screen.getAllByText(/PE/))).toBeInTheDocument();
    expect(primeiro(screen.getAllByRole('link', { name: contem('https://exemplo.org') }))).toBeInTheDocument();
    expect(statusNaLista('Pendente').length).toBeGreaterThan(0);
    expect(screen.queryByText('PENDENTE')).not.toBeInTheDocument();
    expect(primeiro(screen.getAllByText(/31\/12\/2026/))).toBeInTheDocument();
    expect(screen.queryByText(/2026-12-31/)).not.toBeInTheDocument();
  });

  it('RF-08 / CA-11: com o filtro "Rejeitada" e nenhuma rejeitada, mostra a mensagem do filtro; com "Pendente", as duas organizações', async () => {
    organizacaoService.listar.mockImplementation(async ({ status } = {}) =>
      status === 'REJEITADA' ? pagina([]) : pagina([organizacao(1), organizacao(2)]),
    );
    const user = userEvent.setup();
    renderizar();
    expect(primeiro(await screen.findAllByText('Organização 1'))).toBeInTheDocument();

    await user.selectOptions(filtro(), 'Rejeitada');

    expect(await screen.findByText(VAZIA_COM_FILTRO)).toBeInTheDocument();
    expect(screen.queryByText(VAZIA_TODOS)).not.toBeInTheDocument();
    expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'REJEITADA', page: 0 }));
    // o filtro fica no endereço (RNF-10 / CA-12)
    expect(parametrosDoEndereco().get('status')).toBe('REJEITADA');

    await user.selectOptions(filtro(), 'Pendente');

    expect(primeiro(await screen.findAllByText('Organização 1'))).toBeInTheDocument();
    expect(primeiro(screen.getAllByText('Organização 2'))).toBeInTheDocument();
    expect(screen.queryByText(VAZIA_COM_FILTRO)).not.toBeInTheDocument();
    expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 }));
  });

  it('RNF-10 / CA-12: com 22 organizações, mostra as 20 primeiras e "Página 1 de 2"; "Próxima" pede a página 2 com o mesmo filtro e mostra as 2 restantes', async () => {
    const todas = Array.from({ length: 22 }, (_, i) => organizacao(i + 1));
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(todas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 22 }),
    );
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=PENDENTE');

    expect(primeiro(await screen.findAllByText('Organização 20'))).toBeInTheDocument();
    expect(screen.queryByText('Organização 21')).not.toBeInTheDocument();
    expect(screen.getByText('Página 1 de 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    expect(primeiro(await screen.findAllByText('Organização 21'))).toBeInTheDocument();
    expect(primeiro(screen.getAllByText('Organização 22'))).toBeInTheDocument();
    expect(screen.queryByText('Organização 1')).not.toBeInTheDocument();
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled();
    expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 1 }));
  });

  // RNF-10 / CA-12 revisto em 2026-12-04 (1º item da fatia 5): o foco vai para o título da lista, que anuncia "Página N de M"
  it('RNF-10 / CA-12: o título da lista anuncia "Página 2 de 2" e recebe o foco depois de trocar de página', async () => {
    const todas = Array.from({ length: 22 }, (_, i) => organizacao(i + 1));
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(todas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 22 }),
    );
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=PENDENTE');
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    const primeira = primeiro(await screen.findAllByText('Organização 21'));
    const ativo = () => document.activeElement;
    await waitFor(() => expect(ativo().matches('h1, h2, h3, h4, h5, h6, [role="heading"]') && ativo().getAttribute('tabindex') === '-1' && textoDe(ativo()).includes('Página 2 de 2')).toBe(true));
    expect(screen.getByRole('navigation', { name: 'Paginação' })).not.toContainElement(ativo());
    expect(segue(ativo(), primeira)).toBe(true);
  });

  it('RNF-10 / CA-12: com 20 organizações ou menos, a paginação não aparece', async () => {
    organizacaoService.listar.mockResolvedValue(pagina(Array.from({ length: 20 }, (_, i) => organizacao(i + 1))));
    renderizar();

    expect(primeiro(await screen.findAllByText('Organização 20'))).toBeInTheDocument();
    expect(screen.queryByText(/^Página \d+ de \d+$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Próxima' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-12: mudar o filtro volta à página 1', async () => {
    const todas = Array.from({ length: 22 }, (_, i) => organizacao(i + 1));
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(todas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 22 }),
    );
    const user = userEvent.setup();
    renderizar();
    await user.click(await screen.findByRole('button', { name: 'Próxima' }));
    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();

    await user.selectOptions(filtro(), 'Aprovada');

    await waitFor(() => expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'APROVADA', page: 0 })));
  });

  it('RF-08 / CA-4: rejeitar organização pendente com motivo envia o motivo, sem confirmação, e o status passa a "Rejeitada"', async () => {
    organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA])).mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO }]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    // organização pendente não pede a confirmação (RF-08 / CA-9)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledOnce());
    expect(organizacaoService.rejeitar).toHaveBeenCalledWith(7, { motivo: MOTIVO });
    await waitFor(() => expect(statusNaLista('Rejeitada').length).toBeGreaterThan(0));
  });

  it('RF-08 / CA-3, RS-17: rejeitar sem motivo mostra "Informe o motivo da rejeição." e não chama a API', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    const campoMotivo = await rejeitarCom(user, '');

    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(contem(MOTIVO_OBRIGATORIO)));
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });

  it('RF-08 / CA-3: o 400 da API em campos.motivo aparece junto ao campo do motivo', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.rejeitar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { motivo: 'Mensagem do servidor sobre o motivo.' }));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    const campoMotivo = await rejeitarCom(user, MOTIVO);

    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o motivo.')));
  });

  describe('janela única ao rejeitar organização aprovada (RF-08 / CA-9, revista na fatia 4; react-components regra 6)', () => {
    const APROVADA = { ...TRAVESSIA, status: 'APROVADA' };
    const motivoNaJanela = (janela) => within(janela).getByRole('textbox', { name: /^Motivo/ });
    const botaoRejeitar = (janela) => within(janela).getByRole('button', { name: 'Rejeitar organização' });

    async function abrirJanelaDeRejeicao(user) {
      organizacaoService.listar.mockResolvedValue(pagina([APROVADA]));
      renderizar('/admin/organizacoes?status=TODOS');
      await screen.findAllByText('Coletivo Travessia');
      await user.click(primeiro(botoes('Rejeitar')));
      return screen.findByRole('dialog', { name: TITULO_REJEITAR('Coletivo Travessia') });
    }

    it('RF-08 / CA-9: "Rejeitar" abre uma única janela, que é a própria confirmação: a pergunta com o nome, a consequência, o motivo com a dica e o contador, "Rejeitar organização" destrutivo e "Cancelar"', async () => {
      const user = userEvent.setup();
      const janela = await abrirJanelaDeRejeicao(user);

      expect(janela).toHaveAccessibleName(TITULO_REJEITAR('Coletivo Travessia'));
      expect(within(janela).getByText(TEXTO_REJEITAR)).toBeInTheDocument();
      expect(motivoNaJanela(janela)).toHaveAccessibleDescription(contem(DICA_MOTIVO));
      expect(motivoNaJanela(janela)).toHaveAccessibleDescription(contem('0 de 500 caracteres (mínimo 10)'));
      expect(botaoRejeitar(janela).className).toMatch(/danger/);
      expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim|Rejeitar)$/ })).not.toBeInTheDocument();
      expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
      expect(screen.getAllByRole('dialog')).toHaveLength(1);
      // o motivo fica só na janela: nenhum campo de motivo na linha ou no cartão
      expect(screen.getAllByRole('textbox', { name: /^Motivo/ }).every((campo) => janela.contains(campo))).toBe(true);
    });

    it('RF-08 / CA-9, critério 13: ao abrir, o foco está no motivo, nunca em "Rejeitar organização"', async () => {
      const user = userEvent.setup();
      const janela = await abrirJanelaDeRejeicao(user);

      await waitFor(() => expect(motivoNaJanela(janela)).toHaveFocus());
      expect(botaoRejeitar(janela)).not.toHaveFocus();
    });

    it('RF-08 / CA-9, CA-5: "Rejeitar organização" com motivo válido envia a rejeição, sem segunda janela', async () => {
      organizacaoService.rejeitar.mockResolvedValue({ ...APROVADA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
      const user = userEvent.setup();
      const janela = await abrirJanelaDeRejeicao(user);
      organizacaoService.listar.mockResolvedValue(pagina([{ ...APROVADA, status: 'REJEITADA', motivoRejeicao: MOTIVO }]));

      await user.type(motivoNaJanela(janela), MOTIVO);
      await user.click(botaoRejeitar(janela));

      await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledWith(7, { motivo: MOTIVO }));
      expect(organizacaoService.rejeitar).toHaveBeenCalledOnce();
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('RF-08 / CA-9, CA-3, RS-17: com motivo inválido, a mensagem aparece junto ao campo, dentro da janela, e a API não é chamada', async () => {
      const user = userEvent.setup();
      const janela = await abrirJanelaDeRejeicao(user);

      await user.click(botaoRejeitar(janela));

      await waitFor(() => expect(motivoNaJanela(janela)).toHaveAccessibleDescription(contem(MOTIVO_OBRIGATORIO)));
      expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBe(janela);
    });

    it('RF-08 / CA-9: "Cancelar" e Esc fecham a janela sem chamar a API, e a organização continua "Aprovada"', async () => {
      const user = userEvent.setup();
      let janela = await abrirJanelaDeRejeicao(user);
      await user.type(motivoNaJanela(janela), MOTIVO);

      await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      await user.click(primeiro(botoes('Rejeitar')));
      janela = await screen.findByRole('dialog', { name: TITULO_REJEITAR('Coletivo Travessia') });
      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

      expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
      expect(statusNaLista('Aprovada').length).toBeGreaterThan(0);
    });
  });

  describe('descrição nos cartões (RF-08 / CA-12)', () => {
    const DESCRICAO_161 = 'C'.repeat(161);
    const DESCRICAO_160 = 'B'.repeat(160);

    it('RF-08 / CA-12: Ver descrição completa mostra o texto inteiro e passa a Mostrar menos', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([{ ...TRAVESSIA, descricao: DESCRICAO_161 }]));
      const user = userEvent.setup();
      renderizar();

      const botao = primeiro(await screen.findAllByRole('button', { name: 'Ver descrição completa' }));
      expect(botao).toHaveAttribute('aria-expanded', 'false');
      // o texto inteiro está no documento; o corte em 3 linhas é do CSS (line-clamp), conferido na Fase 6
      expect(primeiro(screen.getAllByText(DESCRICAO_161))).toBeInTheDocument();

      await user.click(botao);

      expect(botao).toHaveAccessibleName('Mostrar menos');
      expect(botao).toHaveAttribute('aria-expanded', 'true');

      await user.click(botao);

      expect(botao).toHaveAccessibleName('Ver descrição completa');
      expect(botao).toHaveAttribute('aria-expanded', 'false');
    });

    it('RF-08 / CA-12: descrição de até 160 caracteres não tem o botão', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([{ ...TRAVESSIA, descricao: DESCRICAO_160 }]));
      renderizar();

      expect(primeiro(await screen.findAllByText(DESCRICAO_160))).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Ver descrição completa' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Mostrar menos' })).not.toBeInTheDocument();
    });

    it('RF-08 / CA-12: cada cartão tem as mesmas ações "Aprovar" e "Rejeitar"', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, organizacao(8)]));
      renderizar();

      await screen.findAllByText('Coletivo Travessia');
      // duas organizações pendentes: as ações de cada uma, com o nome dela (RF-08 / CA-27)
      expect(botoes('Aprovar').length).toBeGreaterThanOrEqual(1);
      expect(botoes('Rejeitar').length).toBeGreaterThanOrEqual(1);
      expect(botoes('Aprovar', 'Organização 8').length).toBeGreaterThanOrEqual(1);
      expect(botoes('Rejeitar', 'Organização 8').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('RS-20: nome, descrição e link vindos da API aparecem como texto, nunca como HTML', async () => {
    organizacaoService.listar.mockResolvedValue(
      pagina([{ ...TRAVESSIA, nome: '<b>Coletivo</b> Travessia', descricao: '<img src=x onerror="alert(1)"> Oficinas gratuitas de renda.' }]),
    );
    renderizar();

    expect(primeiro(await screen.findAllByText('<b>Coletivo</b> Travessia'))).toBeInTheDocument();
    expect(primeiro(screen.getAllByText(contem('<img src=x onerror="alert(1)"> Oficinas gratuitas de renda.')))).toBeInTheDocument();
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(document.querySelector('b')).toBeNull();
  });

  it('RS-21: o link externo abre em nova aba com rel noopener noreferrer', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    renderizar();

    const links = await screen.findAllByRole('link', { name: contem('https://exemplo.org') });
    links.forEach((link) => {
      expect(link).toHaveAttribute('href', 'https://exemplo.org');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel').split(' ').sort()).toEqual(['noopener', 'noreferrer']);
    });
  });

  it.each(['http://exemplo.org', 'javascript:alert(1)'])('RS-21: valor que não começa com https não vira link (%s)', async (link) => {
    organizacaoService.listar.mockResolvedValue(pagina([{ ...TRAVESSIA, link }]));
    renderizar();

    expect(primeiro(await screen.findAllByText(contem(link)))).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: contem(link) })).not.toBeInTheDocument();
    expect(document.querySelector('a[href^="javascript"], a[href^="http:"]')).toBeNull();
  });
});

// RNF-10 / CA-15: o resultado de aprovar ou rejeitar vai num aviso passageiro, que não recebe o foco
describe('AdminOrganizacoesPage, aviso passageiro (RNF-10 / CA-15)', () => {
  afterEach(() => vi.useRealTimers());

  const mensagemDoAviso = async (texto) => primeiro(await screen.findAllByText(texto)).closest('[role="status"]');
  // o aviso é o elemento que reúne a mensagem, o botão "Fechar aviso" e a barra (classes.md, Toast)
  const focoForaDoAviso = (mensagem) => {
    expect(mensagem).not.toHaveFocus();
    expect(mensagem.parentElement.contains(document.activeElement)).toBe(false);
  };

  it('RNF-10 / CA-15, RF-08 / CA-2: aprovar mostra Organização aprovada. num aviso passageiro, sem tirar o foco do lugar', async () => {
    organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA])).mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'APROVADA' }]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);

    await enviarAprovacao(user, janela);

    const mensagem = await mensagemDoAviso(APROVADA_MSG);
    expect(mensagem).toHaveAttribute('aria-live', 'polite');
    expect(primeiro(screen.getAllByRole('button', { name: 'Fechar aviso' }))).toBeInTheDocument();
    focoForaDoAviso(mensagem);
    await waitFor(() => expect(statusNaLista('Aprovada').length).toBeGreaterThan(0));
  });

  it('RNF-10 / CA-15, RF-08 / CA-4: rejeitar mostra Organização rejeitada. num aviso passageiro, sem tirar o foco do lugar', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    const mensagem = await mensagemDoAviso(REJEITADA_MSG);
    expect(mensagem).toHaveAttribute('aria-live', 'polite');
    expect(primeiro(screen.getAllByRole('button', { name: 'Fechar aviso' }))).toBeInTheDocument();
    focoForaDoAviso(mensagem);
    expect(screen.queryByText(APROVADA_MSG)).not.toBeInTheDocument();
  });

  // cenários da fatia 2: "Organização rejeitada." tem 2 palavras e fica 3 s (2 s mais 1 s a cada 6 palavras, no mínimo 3 s)
  it('RNF-10 / CA-15: uma nova decisão com o aviso aberto mostra o resultado dela por mais o tempo calculado pelo texto', async () => {
    // o relógio simulado anda junto com o real, para o findBy e o userEvent funcionarem; os saltos são explícitos
    vi.useFakeTimers({ shouldAdvanceTime: true });
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, AURORA]));
    organizacaoService.rejeitar.mockImplementation(async (id) => ({ ...(id === 7 ? TRAVESSIA : AURORA), status: 'REJEITADA', motivoRejeicao: MOTIVO }));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);
    await screen.findAllByText(REJEITADA_MSG);
    act(() => vi.advanceTimersByTime(2000));

    await rejeitarCom(user, MOTIVO, 'Associação Nova Aurora');
    await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenLastCalledWith(8, { motivo: MOTIVO }));
    await screen.findAllByText(REJEITADA_MSG);

    // o primeiro aviso fecharia 1 s depois da segunda decisão; o novo conta 3 s a partir dela
    act(() => vi.advanceTimersByTime(2900));
    expect(primeiro(screen.getAllByText(REJEITADA_MSG))).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByText(REJEITADA_MSG)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-15: Fechar aviso fecha Organização rejeitada. na hora e leva o foco ao título principal da tela', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    await rejeitarCom(user, MOTIVO);
    await screen.findAllByText(REJEITADA_MSG);

    await user.click(primeiro(screen.getAllByRole('button', { name: 'Fechar aviso' })));

    expect(screen.queryByText(REJEITADA_MSG)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toHaveFocus();
  });
});

// Correções do portão de qualidade da fatia 2
describe('AdminOrganizacoesPage, portão da fatia 2', () => {
  it('RNF-10 / CA-8: "Carregando..." é anunciado por leitor de tela (role="status")', async () => {
    organizacaoService.listar.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RNF-10 / CA-4, RF-08 / CA-3: "Cancelar" no motivo fecha o campo e devolve o foco a "Rejeitar", que o abriu', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await abrirRejeicao(user);

    await user.click(primeiro(screen.getAllByRole('button', { name: /^Cancelar/ })));

    await waitFor(() => expect(screen.queryAllByLabelText(/^Motivo da rejeição/)).toHaveLength(0));
    await waitFor(() => expect(botoes('Rejeitar')).toContain(document.activeElement));
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-4, CA-14, RF-08 / CA-3: motivo recusado pela tela leva o foco ao campo "Motivo da rejeição" e o título da aba fica sem o prefixo Erro:', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    const campoMotivo = await rejeitarCom(user, '');

    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(contem(MOTIVO_OBRIGATORIO)));
    await waitFor(() => expect(campoMotivo).toHaveFocus());
    expect(document.title).toBe('Organizações · Tsugira');
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-13: motivo "ab" mostra a mensagem ao sair do campo; ficando válido enquanto digita, ela some', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const campoMotivo = await abrirRejeicao(user);
    await user.type(campoMotivo, 'ab');

    await user.tab();

    await waitFor(() => expect(campoMotivo).toHaveAttribute('aria-invalid', 'true'));
    expect(campoMotivo).toHaveAccessibleDescription(/Erro:/);

    await user.type(campoMotivo, 'cdefghijk');

    await waitFor(() => expect(campoMotivo).not.toHaveAttribute('aria-invalid'));
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });
});

// Terceira rodada do portão da fatia 2
describe('AdminOrganizacoesPage, portão da fatia 2 (terceira rodada)', () => {
  // W3C ARIA22: o leitor de tela só anuncia mudança numa região viva que já estava na página; uma região que nasce junto com
  // o texto pode ficar muda. Por isso a mesma região role="status" fica no DOM e recebe o texto. Desde os cenários da fatia 2
  // (RF-08 / CA-31), ao terminar a carga ela anuncia o total, em vez de ficar vazia.
  it('RNF-10 / CA-8 (W3C ARIA22): a região role="status" continua na página depois de carregar, com o total, e o mesmo nó recebe "Carregando..." ao trocar o filtro', async () => {
    let responder;
    organizacaoService.listar
      .mockReturnValueOnce(
        new Promise((resolver) => {
          responder = resolver;
        }),
      )
      .mockReturnValueOnce(new Promise(() => {}));
    const user = userEvent.setup();
    renderizar();

    const regiao = (await screen.findByText('Carregando...')).closest('[role="status"]');
    expect(regiao).not.toBeNull();

    await act(async () => responder(pagina([TRAVESSIA])));
    await screen.findAllByText('Coletivo Travessia');

    expect(regiao).toBeInTheDocument();
    await waitFor(() => expect(regiao).toHaveTextContent('1 organização com status Pendente.'));

    await user.selectOptions(filtro(), 'Rejeitada');

    await waitFor(() => expect(regiao).toHaveTextContent('Carregando...'));
    expect(screen.getByText('Carregando...').closest('[role="status"]')).toBe(regiao);
  });

  it('RNF-10 / CA-13, RF-08 / CA-3: digitar "abc" no motivo, apagar tudo e sair do campo mostra "Informe o motivo da rejeição."', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const campoMotivo = await abrirRejeicao(user);
    await user.type(campoMotivo, 'abc');
    await user.clear(campoMotivo);

    await user.tab();

    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(contem(MOTIVO_OBRIGATORIO)));
    expect(campoMotivo).toHaveAttribute('aria-invalid', 'true');
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });

  // userEvent.click tira o foco do campo (blur, que valida ao sair e põe a mensagem na tela) antes do clique. No navegador a
  // mensagem empurra o botão para baixo e o clique pode cair fora dele; o jsdom não tem layout, então aqui o teste garante
  // que o mesmo clique que tira o foco do campo também tenta o envio.
  it('RNF-10 / CA-4, CA-13, CA-14, RF-08 / CA-3: com o foco no motivo "curto", um só clique em "Enviar rejeição" tenta o envio: o foco volta ao campo e o título da aba fica sem o prefixo Erro:', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const campoMotivo = await abrirRejeicao(user);
    await user.type(campoMotivo, 'curto');
    expect(campoMotivo).toHaveFocus();
    expect(document.title).toBe('Organizações · Tsugira');

    await user.click(primeiro(screen.getAllByRole('button', { name: /^Enviar rejeição/ })));

    await waitFor(() => expect(campoMotivo).toHaveFocus());
    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Organizações · Tsugira');
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });
});

// Quarta rodada do portão da fatia 2
describe('AdminOrganizacoesPage, portão da fatia 2 (quarta rodada)', () => {
  it('RS-17, RNF-10 / CA-13, RF-08 / CA-3: o 400 da API em campos.motivo continua junto ao motivo depois de focar o campo e sair dele sem mudar', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.rejeitar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { motivo: 'Mensagem do servidor sobre o motivo.' }));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    const campoMotivo = await rejeitarCom(user, MOTIVO);
    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o motivo.')));

    await user.click(campoMotivo);
    await user.tab();

    expect(campoMotivo).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o motivo.'));
    expect(campoMotivo).toHaveAttribute('aria-invalid', 'true');
  });

  it('RNF-10 / CA-4, CA-8: depois de "Tentar de novo" e de a lista chegar, o foco não fica no body: vai ao título principal', async () => {
    organizacaoService.listar.mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar.')).mockResolvedValueOnce(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CARREGAR_FALHOU);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await screen.findAllByText('Coletivo Travessia');
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toHaveFocus();
  });
});

// Quinta rodada do portão da fatia 2 (ux S2)
describe('AdminOrganizacoesPage, portão da fatia 2 (quinta rodada)', () => {
  it('RNF-10 / CA-4, CA-8: quando "Tentar de novo" falha outra vez, o foco vai ao novo "Tentar de novo", não ao body', async () => {
    organizacaoService.listar.mockRejectedValue(erroApi(0, 'Não foi possível conectar.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CARREGAR_FALHOU);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(organizacaoService.listar).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tentar de novo' })).toHaveFocus());
  });
});

// Aprovação com registro (decisão do usuário em 2026-12-03; UC-26, UC-44): a janela, as conferências, a observação, a
// versão e os dados a conferir
describe('AdminOrganizacoesPage, janela de aprovação (RF-08 / CA-2, CA-13, CA-14, CA-16, CA-19 a CA-21, CA-23)', () => {
  it('RF-08 / CA-19: Aprovar abre a janela com as quatro caixas desmarcadas, a Observação e os botões Aprovar e Cancelar', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();

    const janela = await abrirAprovacao(user);

    // as quatro caixas, na ordem de CONFERENCIA_APROVACAO, todas desmarcadas, dentro do grupo "O que você conferiu?"
    const caixas = within(grupo(janela)).getAllByRole('checkbox');
    expect(caixas.map((c) => c.labels?.[0]?.textContent.trim() ?? c.getAttribute('aria-label'))).toEqual(CONFERENCIAS);
    caixas.forEach((c) => expect(c).not.toBeChecked());
    const observacao = campoObservacao(janela);
    expect(observacao).toHaveValue('');
    expect(observacao).toHaveAttribute('autocomplete', 'off');
    expect(observacao).toHaveAttribute('aria-required', 'true');
    expect(observacao).toHaveAccessibleDescription(contem(DICA_OBSERVACAO));
    expect(observacao).toHaveAccessibleDescription(contem('0 de 500 caracteres (mínimo 10)'));
    expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled();
    expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    // abrir a janela não aprova nada
    expect(organizacaoService.aprovar).not.toHaveBeenCalled();
    expect(organizacaoService.consultarAnalise).toHaveBeenCalledWith(7);
  });

  it('RF-08 / CA-19: o contador conta a observação sem os espaços das pontas', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);

    await user.type(campoObservacao(janela), '  Conferido  ');

    expect(campoObservacao(janela)).toHaveAccessibleDescription(contem('9 de 500 caracteres (mínimo 10)'));
    // o contador não é região viva: anunciaria cada letra
    expect(within(janela).getByText(contem('9 de 500 caracteres (mínimo 10)')).closest('[aria-live]')).toBeNull();
  });

  it('RS-30: o formulário de aprovação mostra o aviso sobre dados pessoais junto da observação', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();

    const janela = await abrirAprovacao(user);

    expect(campoObservacao(janela)).toHaveAccessibleDescription(contem(AVISO_DADOS_PESSOAIS));
  });

  it('RF-08 / CA-19: enviar sem nada mostra as duas mensagens, leva o foco à primeira caixa e não chama a API', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(grupo(janela)).toHaveAccessibleDescription(contem(MARQUE_UM)));
    expect(campoObservacao(janela)).toHaveAccessibleDescription(contem(ESCREVA_OBSERVACAO));
    await waitFor(() => expect(caixa(janela, CONFERENCIAS[0])).toHaveFocus());
    expect(organizacaoService.aprovar).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RF-08 / CA-13: desmarcar a única caixa e sair do grupo mostra Marque pelo menos um item conferido.', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await user.click(caixa(janela, CONFERENCIAS[1]));
    await user.click(caixa(janela, CONFERENCIAS[1]));
    expect(grupo(janela)).not.toHaveAccessibleDescription(contem(MARQUE_UM));

    await user.click(campoObservacao(janela));

    await waitFor(() => expect(grupo(janela)).toHaveAccessibleDescription(contem(MARQUE_UM)));
    // marcando de novo, a mensagem é recalculada e some
    await user.click(caixa(janela, CONFERENCIAS[0]));
    await waitFor(() => expect(grupo(janela)).not.toHaveAccessibleDescription(contem(MARQUE_UM)));
    expect(organizacaoService.aprovar).not.toHaveBeenCalled();
  });

  it.each([
    ['em branco', '   ', ESCREVA_OBSERVACAO],
    ['com 9 caracteres', 'Conferido', TAMANHO_OBSERVACAO],
    ['com 501 caracteres', 'a'.repeat(501), TAMANHO_OBSERVACAO],
  ])('RF-08 / CA-14: a observação em branco e a de 9 ou de 501 caracteres mostram a mensagem junto ao campo, e a de 10 é enviada sem os espaços das pontas (%s)', async (_caso, texto, mensagem) => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await user.click(caixa(janela, CONFERENCIAS[1]));
    await user.click(campoObservacao(janela));
    await user.paste(texto);

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(campoObservacao(janela)).toHaveAccessibleDescription(contem(mensagem)));
    expect(campoObservacao(janela)).toHaveAttribute('aria-invalid', 'true');
    expect(organizacaoService.aprovar).not.toHaveBeenCalled();

    // a de 10 caracteres, com espaços nas pontas, é enviada aparada
    await user.clear(campoObservacao(janela));
    await user.type(campoObservacao(janela), '  Conferida.  ');
    await enviarAprovacao(user, janela);

    await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());
    expect(organizacaoService.aprovar.mock.calls[0][1].observacao).toBe('Conferida.');
  });

  it('RS-17: mostra o erro no campo e não chama a API', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await user.click(caixa(janela, CONFERENCIAS[0]));
    await user.type(campoObservacao(janela), 'curta');

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(campoObservacao(janela)).toHaveAccessibleDescription(contem(TAMANHO_OBSERVACAO)));
    expect(organizacaoService.aprovar).not.toHaveBeenCalled();
  });

  it('RF-08 / CA-19: o 400 da API aparece junto ao campo, com a janela aberta', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockRejectedValue(
      erroApi(400, 'Um ou mais campos estão inválidos.', { conferencias: 'Escolha uma das opções da lista.', observacao: 'Mensagem do servidor sobre a observação.' }),
    );
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(grupo(janela)).toHaveAccessibleDescription(contem('Escolha uma das opções da lista.')));
    expect(campoObservacao(janela)).toHaveAccessibleDescription(contem('Mensagem do servidor sobre a observação.'));
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(caixa(janela, CONFERENCIAS[0])).toBeChecked();
    expect(campoObservacao(janela)).toHaveValue(OBSERVACAO);
  });

  it('RF-08 / CA-19: Cancelar e Esc fecham sem chamar a API, devolvem o foco a Aprovar e a janela reabre vazia', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();

    let janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(botoes('Aprovar')).toContain(document.activeElement));
    // sem a janela "Sair sem salvar?"
    expect(screen.queryByText(/Sair sem salvar\?/)).not.toBeInTheDocument();

    janela = await abrirAprovacao(user);
    CONFERENCIAS.forEach((texto) => expect(caixa(janela, texto)).not.toBeChecked());
    expect(campoObservacao(janela)).toHaveValue('');
    await user.type(campoObservacao(janela), OBSERVACAO);
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(botoes('Aprovar')).toContain(document.activeElement));
    janela = await abrirAprovacao(user);
    expect(campoObservacao(janela)).toHaveValue('');

    expect(organizacaoService.aprovar).not.toHaveBeenCalled();
    // reaberta, a janela refaz a consulta de análise
    expect(organizacaoService.consultarAnalise).toHaveBeenCalledTimes(3);
  });

  // acompanhou o contrato (Fase 6, item 1; RF-08 / CA-25 e CA-27): antes, a REJEITADA mostrava a data, o motivo e "Ela volta para análise..."
  it('RF-08 / CA-27, CA-34, CA-25: a organização rejeitada não tem "Aprovar" nem "Rejeitar"; mostra só o status "Rejeitada" e "Ver histórico", sem data, motivo nem frase', async () => {
    const REJEITADA = {
      ...TRAVESSIA,
      status: 'REJEITADA',
      motivoRejeicao: MOTIVO_ESCOPO,
      ultimaDecisao: { decisao: 'REJEITADA', decididoEm: '2026-11-25T14:15:00', motivo: MOTIVO_ESCOPO },
    };
    organizacaoService.listar.mockResolvedValue(pagina([REJEITADA]));
    renderizar('/admin/organizacoes?status=REJEITADA');

    await screen.findAllByText('Coletivo Travessia');
    expect(botoes('Aprovar')).toHaveLength(0);
    expect(botoes('Rejeitar')).toHaveLength(0);
    expect(historicos().length).toBeGreaterThan(0);
    expect(statusNaLista('Rejeitada').length).toBeGreaterThan(0);
    expect(textoDe(document.body)).not.toContain('25/11/2026');
    expect(textoDe(document.body)).not.toContain(MOTIVO_ESCOPO);
    expect(textoDe(document.body)).not.toContain(VOLTA_PARA_ANALISE);
    expect(textoDe(document.body)).not.toMatch(/Rejeitada (antes )?em/);
  });

  it('RF-08 / CA-2: aprovar pela janela envia as conferências e a observação e a organização passa a Aprovada', async () => {
    organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA])).mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'APROVADA' }]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());
    const [id, dados] = organizacaoService.aprovar.mock.calls[0];
    expect(id).toBe(7);
    expect([...dados.conferencias].sort()).toEqual(['CONTATO', 'SITE_OU_REDE_SOCIAL']);
    expect(dados.observacao).toBe(OBSERVACAO);
    await waitFor(() => expect(statusNaLista('Aprovada').length).toBeGreaterThan(0));
    expect(statusNaLista('Pendente')).toHaveLength(0);
  });

  it('RS-15: a janela de aprovação envia a versão que recebeu com os dados', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.consultarAnalise.mockResolvedValueOnce(analise(TRAVESSIA, { versao: 3 })).mockResolvedValueOnce(analise(TRAVESSIA, { versao: 4 }));
    organizacaoService.aprovar.mockRejectedValueOnce(erroApi(409, DADOS_MUDARAM)).mockResolvedValueOnce({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());
    expect(organizacaoService.aprovar.mock.calls[0][1]).toEqual({ conferencias: expect.any(Array), observacao: OBSERVACAO, versao: 3 });

    // depois do 409, a janela consulta de novo e passa a guardar a versão nova
    await waitFor(() => expect(organizacaoService.consultarAnalise).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(caixa(janela, CONFERENCIAS[0])).not.toBeChecked());
    await user.click(caixa(janela, CONFERENCIAS[0]));
    await enviarAprovacao(user, janela);

    await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledTimes(2));
    expect(organizacaoService.aprovar.mock.calls[1][1]).toEqual({ conferencias: ['SITE_OU_REDE_SOCIAL'], observacao: OBSERVACAO, versao: 4 });
  });

  it('RS-15: depois do 409 de versão, a janela mostra a mensagem, recarrega os dados e desmarca as conferências', async () => {
    const DESCRICAO_NOVA = 'Oficinas de documentação e de renda, agora também aos sábados.';
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.consultarAnalise
      .mockResolvedValueOnce(analise(TRAVESSIA))
      .mockResolvedValueOnce({ ...analise(TRAVESSIA, { versao: 4 }), organizacao: { ...TRAVESSIA, descricao: DESCRICAO_NOVA } });
    organizacaoService.aprovar.mockRejectedValue(erroApi(409, DADOS_MUDARAM));
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);

    await enviarAprovacao(user, janela);

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(DADOS_MUDARAM);
    await waitFor(() => expect(alerta).toHaveFocus());
    // os dados atuais, as caixas desmarcadas e a observação mantida
    expect(await within(janela).findByText(contem(DESCRICAO_NOVA))).toBeInTheDocument();
    CONFERENCIAS.forEach((texto) => expect(caixa(janela, texto)).not.toBeChecked());
    expect(campoObservacao(janela)).toHaveValue(OBSERVACAO);
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(organizacaoService.consultarAnalise).toHaveBeenCalledTimes(2);
  });

  it('RF-08 / CA-16: depois do 200, a janela fecha e o Toast mostra Organização aprovada.', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar();
    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);

    await enviarAprovacao(user, janela);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const mensagem = primeiro(await screen.findAllByText(APROVADA_MSG)).closest('[role="status"]');
    expect(mensagem).toHaveAttribute('aria-live', 'polite');
    expect(primeiro(screen.getAllByRole('button', { name: 'Fechar aviso' }))).toBeInTheDocument();
  });

  describe('dados a conferir (RF-08 / CA-20, CA-21; RS-48; UC-44)', () => {
    it('RF-08 / CA-20: a janela de aprovação mostra a descrição, a cidade e a UF, o link e o e-mail informado no cadastro; sem link, Esta organização não informou link.', async () => {
      const COM_LINK = { ...TRAVESSIA, link: 'https://www.coletivotravessia.org/oficinas', cidade: 'Olinda', uf: 'PE' };
      organizacaoService.listar.mockResolvedValue(pagina([COM_LINK, { ...AURORA, link: null }]));
      organizacaoService.consultarAnalise.mockImplementation(async (id) => (id === 7 ? analise(COM_LINK) : analise({ ...AURORA, link: null }, { emailResponsavel: 'bruno@exemplo.com' })));
      const user = userEvent.setup();
      renderizar();

      let janela = await abrirAprovacao(user);

      const texto = textoDe(janela);
      // a descrição completa vem da consulta, não da linha da lista
      expect(texto).toContain('Oficinas gratuitas de documentação, orientação jurídica e renda para adultos.');
      expect(texto).toContain('Olinda');
      expect(texto).toContain('PE');
      expect(within(janela).getByRole('link', { name: contem('https://www.coletivotravessia.org/oficinas') })).toHaveAttribute(
        'href',
        'https://www.coletivotravessia.org/oficinas',
      );
      expect(texto).toContain('E-mail informado no cadastro (não confirmado): ana@exemplo.com');
      expect(texto).not.toContain('Esta organização não informou link.');
      await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

      janela = await abrirAprovacao(user, 'Associação Nova Aurora');

      expect(textoDe(janela)).toContain('Esta organização não informou link.');
      expect(textoDe(janela)).toContain('E-mail informado no cadastro (não confirmado): bruno@exemplo.com');
    });

    it('RS-48: a janela de aprovação mostra o e-mail do responsável como não confirmado, em texto', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);

      expect(textoDe(janela)).toContain('E-mail informado no cadastro (não confirmado): ana@exemplo.com');
      // como texto: sem link mailto (CN-8)
      expect(janela.querySelector('a[href^="mailto:"]')).toBeNull();
      expect(within(janela).queryByRole('link', { name: contem('ana@exemplo.com') })).not.toBeInTheDocument();
      // o e-mail só existe na janela, nunca na lista
      expect(document.body.textContent.split('ana@exemplo.com')).toHaveLength(2);
    });

    it('RF-08 / CA-20: enquanto a consulta de análise não responde, a janela mostra Carregando..., e no erro, Tentar de novo', async () => {
      const primeira = pendente();
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      organizacaoService.consultarAnalise.mockReturnValueOnce(primeira.promessa).mockResolvedValueOnce(analise(TRAVESSIA));
      const user = userEvent.setup();
      renderizar();

      await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar Coletivo Travessia' })));
      const janela = await screen.findByRole('dialog', { name: "Aprovar a organização 'Coletivo Travessia'" });

      expect(within(janela).getByText('Carregando...')).toBeInTheDocument();
      const aprovar = within(janela).queryByRole('button', { name: 'Aprovar' });
      if (aprovar) expect(aprovar).toBeDisabled();

      await act(async () => primeira.rejeitar(erroApi(0, MSG_REDE)));

      expect(await within(janela).findByText(CARREGAR_FALHOU)).toBeInTheDocument();
      expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
      await user.click(within(janela).getByRole('button', { name: 'Tentar de novo' }));

      await waitFor(() => expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled());
      expect(within(grupo(janela)).getAllByRole('checkbox')).toHaveLength(4);
      expect(organizacaoService.consultarAnalise).toHaveBeenCalledTimes(2);
      expect(organizacaoService.aprovar).not.toHaveBeenCalled();
    });

    it.each([
      [
        'uma',
        [{ nome: 'Coletivo Travessia', status: 'APROVADA' }],
        'Já existe outra organização com este nome: Coletivo Travessia (Aprovada). Confira se não é uma imitação antes de aprovar.',
      ],
      [
        'duas',
        [
          { nome: 'Coletivo Travessia', status: 'APROVADA' },
          { nome: 'COLETIVO TRAVESSIA', status: 'REJEITADA' },
        ],
        'Já existe outra organização com este nome: Coletivo Travessia (Aprovada), COLETIVO TRAVESSIA (Rejeitada). Confira se não é uma imitação antes de aprovar.',
      ],
      ['nenhuma', [], null],
    ])('RS-48: a janela de aprovação mostra o aviso de nome repetido (%s)', async (_caso, nomesRepetidos, aviso) => {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      organizacaoService.consultarAnalise.mockResolvedValue(analise(TRAVESSIA, { nomesRepetidos }));
      organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);

      if (aviso) expect(textoDe(janela)).toContain(aviso);
      else expect(textoDe(janela)).not.toContain('Já existe outra organização com este nome');
      // o aviso não impede aprovar
      await preencherAprovacao(user, janela);
      await enviarAprovacao(user, janela);
      await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());
    });
  });
});

// Cenários antecipados da fatia 2 (decisões do usuário em 2026-12-03; UC-25, UC-26, UC-27, UC-43, UC-44)
describe('AdminOrganizacoesPage, cenários da fatia 2', () => {
  it('RF-08 / CA-10: sem organizações, o filtro Pendente mostra Nenhuma organização esperando análise. e o filtro Todos, Nenhuma organização se cadastrou ainda.', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(VAZIA_PENDENTE)).toBeInTheDocument();
    expect(screen.queryByText(VAZIA_TODOS)).not.toBeInTheDocument();
    expect(organizacaoService.listar.mock.calls[0][0]).toEqual(expect.objectContaining({ status: 'PENDENTE', page: 0 }));

    await user.selectOptions(filtro(), 'Todos');

    expect(await screen.findByText(VAZIA_TODOS)).toBeInTheDocument();
    expect(screen.queryByText(VAZIA_PENDENTE)).not.toBeInTheDocument();
    expect(organizacaoService.listar.mock.calls.at(-1)[0]?.status).toBeUndefined();
  });

  it('RF-08 / CA-31: sem status no endereço, a lista abre com o filtro Pendente e pede status PENDENTE; Todos fica no endereço e chama a API sem status', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();

    await screen.findAllByText('Coletivo Travessia');
    expect(filtro()).toHaveDisplayValue('Pendente');
    expect(organizacaoService.listar).toHaveBeenCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 }));

    await user.selectOptions(filtro(), 'Todos');

    await waitFor(() => expect(parametrosDoEndereco().get('status')).toBe('TODOS'));
    await waitFor(() => expect(organizacaoService.listar).toHaveBeenCalledTimes(2));
    expect(organizacaoService.listar.mock.calls[1][0]).not.toHaveProperty('status', expect.anything());
    expect(organizacaoService.listar.mock.calls[1][0]?.status).toBeUndefined();
    expect(filtro()).toHaveDisplayValue('Todos');
  });

  it.each([
    ['/admin/organizacoes?status=TODOS', 'Todos', undefined],
    ['/admin/organizacoes?status=APROVADA', 'Aprovada', 'APROVADA'],
    // valor fora da lista vale como ausente
    ['/admin/organizacoes?status=QUALQUER', 'Pendente', 'PENDENTE'],
  ])('RF-08 / CA-31: o filtro vem do endereço (%s)', async (entrada, texto, status) => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    renderizar(entrada);

    await screen.findAllByText('Coletivo Travessia');
    expect(filtro()).toHaveDisplayValue(texto);
    expect(organizacaoService.listar.mock.calls[0][0]?.status).toBe(status);
  });

  it.each([
    ['/admin/organizacoes', pagina([TRAVESSIA], { totalElementos: 1 }), '1 organização com status Pendente.'],
    ['/admin/organizacoes', pagina([TRAVESSIA, AURORA, organizacao(9)], { totalElementos: 3 }), '3 organizações com status Pendente.'],
    // o total do filtro, não o da página
    [
      '/admin/organizacoes?status=TODOS',
      pagina(Array.from({ length: 20 }, (_, i) => organizacao(i + 1)), { totalElementos: 25, totalPaginas: 2 }),
      '25 organizações no total.',
    ],
    ['/admin/organizacoes', pagina([]), VAZIA_PENDENTE],
  ])('RF-08 / CA-31: ao terminar de carregar, anuncia o total do filtro (%s, %s)', async (entrada, resposta, anuncio) => {
    const carga = pendente();
    organizacaoService.listar.mockReturnValue(carga.promessa);
    renderizar(entrada);
    const regiao = (await screen.findByText('Carregando...')).closest('[role="status"]');

    await act(async () => carga.resolver(resposta));

    await waitFor(() => expect(regiao).toHaveTextContent(anuncio));
    expect(regiao).not.toHaveTextContent('Carregando...');
  });

  it('RF-08 / CA-32: a página fica no endereço, e o endereço com pagina=2 abre a página 2 com o filtro Pendente', async () => {
    const todas = Array.from({ length: 25 }, (_, i) => organizacao(i + 1));
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(todas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 25 }),
    );
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?pagina=2');

    expect(primeiro(await screen.findAllByText('Organização 21'))).toBeInTheDocument();
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    expect(filtro()).toHaveDisplayValue('Pendente');
    expect(organizacaoService.listar).toHaveBeenCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 1 }));

    await user.click(screen.getByRole('button', { name: 'Anterior' }));

    await waitFor(() => expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 })));
    expect(['1', null]).toContain(parametrosDoEndereco().get('pagina'));

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    await waitFor(() => expect(parametrosDoEndereco().get('pagina')).toBe('2'));
  });

  it('RF-08 / CA-17: Ver histórico leva ao histórico da organização, no cartão e na tabela', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, AURORA]));
    const user = userEvent.setup();
    renderizar();

    await screen.findAllByText('Coletivo Travessia');
    const links = historicos();
    expect(links.length).toBeGreaterThan(0);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/admin/organizacoes/7/historico'));
    historicos('Associação Nova Aurora').forEach((link) => expect(link).toHaveAttribute('href', '/admin/organizacoes/8/historico'));
    // a lista não chama o histórico
    expect(organizacaoService.listarDecisoes).toBeUndefined();

    await user.click(links.at(-1));

    expect(await screen.findByText('Histórico da organização 7')).toBeInTheDocument();
    expect(screen.getByText('Nome no estado: Coletivo Travessia')).toBeInTheDocument();
    // o nome viaja no estado da navegação, nunca no endereço (RS-33)
    expect(roteador.state.location.search).toBe('');
  });

  it('RF-08 / CA-27: cada organização mostra só as ações do seu status, com o nome dela no nome acessível de cada botão', async () => {
    organizacaoService.listar.mockResolvedValue(
      pagina([
        organizacao(1, { nome: 'Grupo Mulheres em Rede', status: 'APROVADA' }),
        organizacao(2, { nome: 'Associação Nova Aurora', status: 'REJEITADA', motivoRejeicao: MOTIVO }),
        organizacao(3, { nome: 'Coletivo Travessia', status: 'PENDENTE' }),
      ]),
    );
    renderizar('/admin/organizacoes?status=TODOS');

    await screen.findAllByText('Grupo Mulheres em Rede');
    // APROVADA: "Rejeitar" e "Ver histórico"
    expect(botoes('Aprovar', 'Grupo Mulheres em Rede')).toHaveLength(0);
    expect(botoes('Rejeitar', 'Grupo Mulheres em Rede').length).toBeGreaterThan(0);
    expect(historicos('Grupo Mulheres em Rede').length).toBeGreaterThan(0);
    // REJEITADA: só "Ver histórico" (fatia 6, CA-34)
    expect(botoes('Aprovar', 'Associação Nova Aurora')).toHaveLength(0);
    expect(botoes('Rejeitar', 'Associação Nova Aurora')).toHaveLength(0);
    expect(historicos('Associação Nova Aurora').length).toBeGreaterThan(0);
    // PENDENTE: as três
    expect(botoes('Aprovar', 'Coletivo Travessia').length).toBeGreaterThan(0);
    expect(botoes('Rejeitar', 'Coletivo Travessia').length).toBeGreaterThan(0);
    expect(historicos('Coletivo Travessia').length).toBeGreaterThan(0);
    // nenhum botão de ação só com o rótulo
    expect(screen.queryByRole('button', { name: 'Aprovar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Rejeitar' })).not.toBeInTheDocument();
  });

  it.each([
    ['https://www.coletivotravessia.org/oficinas', 'www.coletivotravessia.org'],
    // domínio com letras de outro alfabeto: o nome do servidor aparece em ASCII (punycode), lido com o URL do navegador
    ['https://аррӏе.com', 'xn--80ak6aa92e.com'],
  ])('RS-21: o link da organização mostra ao ADMIN o nome do servidor em ASCII e o aviso de saída (%s)', async (link, servidor) => {
    const ORG = { ...TRAVESSIA, link };
    organizacaoService.listar.mockResolvedValue(pagina([ORG]));
    organizacaoService.consultarAnalise.mockResolvedValue(analise(ORG));
    const user = userEvent.setup();
    renderizar();

    // na linha e no cartão
    expect(primeiro(await screen.findAllByText(servidor))).toBeInTheDocument();
    expect(primeiro(screen.getAllByRole('link', { name: contem(link) }))).toHaveAttribute('href', link);
    expect(primeiro(screen.getAllByText(contem(AVISO_DE_SAIDA)))).toBeInTheDocument();

    // na janela de aprovação
    const janela = await abrirAprovacao(user);
    expect(within(janela).getByText(servidor)).toBeInTheDocument();
    expect(within(janela).getByRole('link', { name: contem(link) })).toHaveAttribute('href', link);
    expect(textoDe(janela)).toContain(AVISO_DE_SAIDA);
  });

  it('RS-48: a lista do ADMIN avisa a edição feita depois da aprovação', async () => {
    organizacaoService.listar.mockResolvedValue(
      pagina([
        // aprovada em 20/11 e editada em 28/11: com a frase
        organizacao(1, {
          nome: 'Grupo Mulheres em Rede',
          status: 'APROVADA',
          editadoEm: '2026-11-28T16:00:00',
          ultimaDecisao: { decisao: 'APROVADA', decididoEm: '2026-11-20T09:00:00', motivo: null },
        }),
        // aprovada e nunca editada
        organizacao(2, { nome: 'Rede Recomeço', status: 'APROVADA', ultimaDecisao: { decisao: 'APROVADA', decididoEm: '2026-11-21T09:00:00', motivo: null } }),
        // editada antes da aprovação
        organizacao(3, {
          nome: 'Associação Nova Aurora',
          status: 'APROVADA',
          editadoEm: '2026-11-15T10:00:00',
          ultimaDecisao: { decisao: 'APROVADA', decididoEm: '2026-11-22T09:00:00', motivo: null },
        }),
        // pendente e rejeitada editadas: sem a frase
        organizacao(4, { nome: 'Coletivo Travessia', status: 'PENDENTE', editadoEm: '2026-11-16T10:00:00' }),
        organizacao(5, {
          nome: 'Instituto Ponte',
          status: 'REJEITADA',
          editadoEm: '2026-11-17T10:00:00',
          ultimaDecisao: { decisao: 'REJEITADA', decididoEm: '2026-11-10T09:00:00', motivo: MOTIVO },
        }),
      ]),
    );
    renderizar('/admin/organizacoes?status=TODOS');

    await screen.findAllByText('Grupo Mulheres em Rede');
    const frases = screen.getAllByText(contem('Editada depois da aprovação em'));
    expect(frases.length).toBeGreaterThan(0);
    frases.forEach((frase) => expect(textoDe(frase)).toContain('Editada depois da aprovação em 28/11/2026'));
    for (const data of ['15/11/2026', '16/11/2026', '17/11/2026']) {
      expect(document.body.textContent).not.toContain(`Editada depois da aprovação em ${data}`);
    }
  });

  it('RF-08 / CA-25: a PENDENTE que voltou da rejeição mostra "Rejeitada antes em 25/11/2026. Motivo: ..." na linha e na janela; sem decisão ou com aprovação, não', async () => {
    const DE_VOLTA = {
      ...TRAVESSIA,
      status: 'PENDENTE',
      ultimaDecisao: { decisao: 'REJEITADA', decididoEm: '2026-11-25T14:15:00', motivo: MOTIVO_ESCOPO },
    };
    organizacaoService.listar.mockResolvedValue(
      pagina([
        DE_VOLTA,
        organizacao(8, { nome: 'Grupo Mulheres em Rede', status: 'APROVADA', ultimaDecisao: { decisao: 'APROVADA', decididoEm: '2026-11-20T09:00:00', motivo: null } }),
        organizacao(9, { nome: 'Rede Recomeço' }),
      ]),
    );
    organizacaoService.consultarAnalise.mockResolvedValue(analise(DE_VOLTA));
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');

    await screen.findAllByText('Coletivo Travessia');
    expect(textoDe(document.body)).toContain(REJEITADA_ANTES);
    // a PENDENTE não leva a frase da REJEITADA, e a aprovada e a sem decisão não mostram a linha
    expect(textoDe(document.body)).not.toContain(VOLTA_PARA_ANALISE);
    expect(textoDe(document.body)).not.toContain('Última decisão:');
    expect(textoDe(document.body)).not.toMatch(/Aprovada em 20\/11\/2026/);

    const janela = await abrirAprovacao(user);
    expect(textoDe(janela)).toContain(REJEITADA_ANTES);
  });

  it('RF-08 / CA-26: o motivo da rejeição tem a dica e o contador, que acompanha a digitação', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();

    const campoMotivo = await abrirRejeicao(user);

    expect(campoMotivo).toHaveAccessibleDescription(contem(DICA_MOTIVO));
    expect(campoMotivo).toHaveAccessibleDescription(contem('0 de 500 caracteres (mínimo 10)'));

    await user.type(campoMotivo, 'Fora do escopo');

    expect(campoMotivo).toHaveAccessibleDescription(contem('14 de 500 caracteres (mínimo 10)'));
    expect(primeiro(screen.getAllByText(contem('14 de 500 caracteres (mínimo 10)'))).closest('[aria-live]')).toBeNull();
  });

  describe('depois de aprovar ou de rejeitar (RF-08 / CA-28)', () => {
    async function decidir(user, acao) {
      if (acao === 'aprovar') {
        const janela = await abrirAprovacao(user);
        await preencherAprovacao(user, janela);
        await enviarAprovacao(user, janela);
      } else {
        await rejeitarCom(user, MOTIVO);
      }
    }

    it.each([
      ['aprovar', APROVADA_MSG, 'APROVADA'],
      ['rejeitar', REJEITADA_MSG, 'REJEITADA'],
    ])(
      'RF-08 / CA-28: depois de aprovar ou de rejeitar, a lista é pedida de novo com o mesmo filtro e a mesma página, o aviso aparece junto da organização e o foco vai para Ver histórico (%s)',
      async (acao, mensagem, novoStatus) => {
        const resposta = (conteudo) => pagina(conteudo, { numero: 1, totalPaginas: 2, totalElementos: 22 });
        organizacaoService.listar.mockResolvedValueOnce(resposta([TRAVESSIA, AURORA])).mockResolvedValue(resposta([{ ...TRAVESSIA, status: novoStatus }, AURORA]));
        organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
        organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
        const user = userEvent.setup();
        renderizar('/admin/organizacoes?status=TODOS&pagina=2');
        await screen.findAllByText('Coletivo Travessia');

        await decidir(user, acao);

        await waitFor(() => expect(organizacaoService.listar).toHaveBeenCalledTimes(2));
        organizacaoService.listar.mock.calls.forEach(([parametros]) => {
          expect(parametros).toEqual(expect.objectContaining({ page: 1 }));
          expect(parametros?.status).toBeUndefined();
        });
        // o aviso fica junto da organização: depois de um elemento dela e antes da organização seguinte
        const aviso = primeiro(await screen.findAllByText(mensagem));
        expect(historicos().some((link) => segue(link, aviso))).toBe(true);
        expect(historicos('Associação Nova Aurora').some((link) => segue(aviso, link))).toBe(true);
        await waitFor(() => expect(historicos()).toContain(document.activeElement));
      },
    );

    it('RF-08 / CA-28: com o filtro Pendente, o foco vai para o título da lista e o aviso aparece abaixo dele', async () => {
      organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA, AURORA])).mockResolvedValue(pagina([AURORA]));
      organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      await decidir(user, 'aprovar');

      await waitFor(() => expect(screen.queryAllByText('Coletivo Travessia')).toHaveLength(0));
      await waitFor(() => expect(document.activeElement.tagName).toMatch(/^H[1-6]$/));
      const titulo = document.activeElement;
      const aviso = primeiro(await screen.findAllByText(APROVADA_MSG));
      expect(segue(titulo, aviso)).toBe(true);
      expect(historicos('Associação Nova Aurora').some((link) => segue(aviso, link))).toBe(true);
      expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 }));
    });
  });

  describe('erro de uma ação (RF-08 / CA-29; RNF-10 / CA-16)', () => {
    it.each([
      ['falha de rede', erroApi(0, MSG_REDE)],
      ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
      ['sem resposta em 20 s (status 0)', erroApi(0, MSG_REDE)],
    ])('RF-08 / CA-29: a falha da rejeição aparece dentro da linha da organização, com o foco, e mantém o motivo (%s)', async (_caso, erro) => {
      const FALHOU = "Não foi possível rejeitar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo.";
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, AURORA]));
      organizacaoService.rejeitar.mockRejectedValue(erro);
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      const campoMotivo = await rejeitarCom(user, MOTIVO);

      const alerta = primeiro((await screen.findAllByRole('alert')).filter((a) => textoDe(a).includes(FALHOU)));
      expect(alerta).toBeDefined();
      await waitFor(() => expect(screen.getAllByRole('alert')).toContain(document.activeElement));
      // dentro da linha ou do cartão: depois de um elemento da organização e antes da seguinte
      expect(historicos().some((link) => segue(link, alerta))).toBe(true);
      expect(historicos('Associação Nova Aurora').some((link) => segue(alerta, link))).toBe(true);
      expect(campoMotivo).toHaveValue(MOTIVO);
      expect(screen.queryByText(REJEITADA_MSG)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
    });

    it.each([
      [
        'aprovação, falha de rede',
        'aprovar',
        erroApi(0, MSG_REDE),
        "Não foi possível aprovar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo.",
      ],
      ['aprovação, 404', 'aprovar', erroApi(404, 'Organização não encontrada.'), 'Organização não encontrada.'],
      [
        'rejeição de uma aprovada, erro 500',
        'rejeitar',
        erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.'),
        "Não foi possível rejeitar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo.",
      ],
    ])(
      'RF-08 / CA-29: a falha de uma ação feita numa janela aparece dentro da janela, que continua aberta com o que foi preenchido (%s)',
      async (_caso, acao, erro, mensagem) => {
        const ORG = acao === 'rejeitar' ? { ...TRAVESSIA, status: 'APROVADA' } : TRAVESSIA;
        organizacaoService.listar.mockResolvedValue(pagina([ORG]));
        organizacaoService.aprovar.mockRejectedValue(erro);
        organizacaoService.rejeitar.mockRejectedValue(erro);
        const user = userEvent.setup();
        renderizar('/admin/organizacoes?status=TODOS');
        await screen.findAllByText('Coletivo Travessia');

        let janela;
        let campoMotivo;
        if (acao === 'aprovar') {
          janela = await abrirAprovacao(user);
          await preencherAprovacao(user, janela);
          await enviarAprovacao(user, janela);
        } else {
          // RF-08 / CA-9 (fatia 4): a organização aprovada tem o motivo dentro da própria janela
          await user.click(primeiro(botoes('Rejeitar')));
          janela = await screen.findByRole('dialog', { name: TITULO_REJEITAR('Coletivo Travessia') });
          campoMotivo = within(janela).getByRole('textbox', { name: /^Motivo/ });
          await user.type(campoMotivo, MOTIVO);
          await user.click(within(janela).getByRole('button', { name: 'Rejeitar organização' }));
        }

        const alerta = await within(janela).findByRole('alert');
        expect(alerta).toHaveTextContent(mensagem);
        await waitFor(() => expect(alerta).toHaveFocus());
        expect(screen.getByRole('dialog')).toBe(janela);
        if (acao === 'aprovar') {
          expect(caixa(janela, CONFERENCIAS[0])).toBeChecked();
          expect(caixa(janela, CONFERENCIAS[1])).toBeChecked();
          expect(campoObservacao(janela)).toHaveValue(OBSERVACAO);
        } else {
          expect(campoMotivo).toHaveValue(MOTIVO);
        }
        // nada vai para um aviso atrás da janela
        expect(screen.getAllByRole('alert').every((a) => janela.contains(a))).toBe(true);
      },
    );
  });

  it.each(['aprovar', 'rejeitar'])('RF-08 / CA-30: com o 401 na aprovação ou na rejeição, a página não guarda rascunho (%s)', async (acao) => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    organizacaoService.rejeitar.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    if (acao === 'aprovar') {
      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela);
      await enviarAprovacao(user, janela);
      await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());
    } else {
      await rejeitarCom(user, MOTIVO);
      await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledOnce());
    }
    // dá tempo de a página reagir ao 401 antes de conferir
    await new Promise((r) => setTimeout(r, 50));

    expect(sessao.guardarRascunho).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: a rejeição ainda sem resposta mantém os botões da organização desabilitados quando a de outra termina antes', async () => {
    const daTravessia = pendente();
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, AURORA]));
    organizacaoService.rejeitar.mockImplementation((id) =>
      id === 7 ? daTravessia.promessa : Promise.resolve({ ...AURORA, status: 'REJEITADA', motivoRejeicao: MOTIVO }),
    );
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);
    await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledWith(7, { motivo: MOTIVO }));
    await rejeitarCom(user, MOTIVO, 'Associação Nova Aurora');
    await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledWith(8, { motivo: MOTIVO }));
    // a resposta da outra chegou e a lista foi pedida de novo
    await waitFor(() => expect(organizacaoService.listar).toHaveBeenCalledTimes(2));

    const daOrganizacao = screen.queryAllByRole('button', { name: /Coletivo Travessia/ });
    expect(daOrganizacao.length).toBeGreaterThan(0);
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    daOrganizacao.forEach((botao) => expect(botao).toHaveAttribute('aria-disabled', 'true'));
    daOrganizacao.forEach((botao) => expect(botao).not.toHaveAttribute('disabled'));
    const janelasAntes = screen.queryAllByRole('dialog').length;
    await user.click(daOrganizacao[0]);
    expect(screen.queryAllByRole('dialog')).toHaveLength(janelasAntes);
    expect(screen.getAllByRole('button').some((botao) => botao.getAttribute('aria-busy') === 'true')).toBe(true);

    await act(async () => daTravessia.resolver({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO }));

    await waitFor(() => expect(screen.getAllByRole('button').some((botao) => botao.getAttribute('aria-busy') === 'true')).toBe(false));
    // um pedido só por organização: um registro só no histórico de cada uma
    expect(organizacaoService.rejeitar.mock.calls.filter(([id]) => id === 7)).toHaveLength(1);
    expect(organizacaoService.rejeitar.mock.calls.filter(([id]) => id === 8)).toHaveLength(1);
  });
});

// Correções do /gate da fatia 2 (rodada 9; contrato no 904aee1): envio que não fecha, motivo que não se perde, página que deixou
// de existir e foco dentro da janela depois de "Tentar de novo"
describe('AdminOrganizacoesPage, portão da fatia 2 (rodada 9)', () => {
  it.each(['Cancelar', 'Esc'])(
    'RF-08 / CA-19: enquanto a aprovação está sendo enviada, Cancelar e Esc não fecham a janela; com a resposta, voltam a funcionar (%s)',
    async (acao) => {
      const envio = pendente();
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      organizacaoService.aprovar.mockReturnValue(envio.promessa);
      const user = userEvent.setup();
      renderizar();
      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela);
      await enviarAprovacao(user, janela);
      await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());

      await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));

      expect(screen.getByRole('dialog')).toBe(janela);
      // o foco dentro da janela, para o Esc chegar a ela
      await user.click(janela);
      await user.keyboard('{Escape}');

      expect(screen.getByRole('dialog')).toBe(janela);
      expect(campoObservacao(janela)).toHaveValue(OBSERVACAO);

      // a resposta chega (falha de rede): a janela continua aberta, com o aviso, e Cancelar e Esc voltam a fechar
      await act(async () => envio.rejeitar(erroApi(0, MSG_REDE)));
      await within(janela).findByRole('alert');
      if (acao === 'Cancelar') await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
      else await user.keyboard('{Escape}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(organizacaoService.aprovar).toHaveBeenCalledOnce();
    },
  );

  it('RF-08 / CA-26: enquanto a rejeição está sendo enviada, Cancelar e Esc não fecham o campo do motivo; com a resposta, Cancelar volta a fechar', async () => {
    const envio = pendente();
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, AURORA]));
    organizacaoService.rejeitar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    await rejeitarCom(user, MOTIVO);
    await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledOnce());
    const camposDoMotivo = () => screen.queryAllByLabelText(/^Motivo da rejeição/);

    await user.click(primeiro(screen.getAllByRole('button', { name: /^Cancelar/ })));

    expect(camposDoMotivo().length).toBeGreaterThan(0);
    await user.click(primeiro(camposDoMotivo()));
    await user.keyboard('{Escape}');

    expect(camposDoMotivo().length).toBeGreaterThan(0);
    expect(primeiro(camposDoMotivo())).toHaveValue(MOTIVO);

    // a resposta chega (falha de rede): o campo continua aberto, com o motivo, e Cancelar volta a fechar
    await act(async () => envio.rejeitar(erroApi(0, MSG_REDE)));
    await waitFor(() => expect(primeiro(screen.getAllByRole('button', { name: /^Cancelar/ }))).toBeEnabled());
    expect(primeiro(camposDoMotivo())).toHaveValue(MOTIVO);
    await user.click(primeiro(screen.getAllByRole('button', { name: /^Cancelar/ })));

    await waitFor(() => expect(camposDoMotivo()).toHaveLength(0));
    expect(organizacaoService.rejeitar).toHaveBeenCalledOnce();
  });

  it.each([
    ['cartão', 0],
    ['linha da tabela', 1],
  ])(
    'RF-08 / CA-26: com o campo do motivo aberto e Fora do escopo digitado, escolher de novo o Rejeitar que o abriu mantém o texto e leva o foco ao campo (%s)',
    async (_onde, indice) => {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      await user.click(botoes('Rejeitar')[indice]);
      const campoMotivo = primeiro(await screen.findAllByLabelText(/^Motivo da rejeição/));
      await user.type(campoMotivo, 'Fora do escopo');

      await user.click(botoes('Rejeitar')[indice]);

      const campos = screen.getAllByLabelText(/^Motivo da rejeição/);
      campos.forEach((campo) => expect(campo).toHaveValue('Fora do escopo'));
      await waitFor(() => expect(campos).toContain(document.activeElement));
      expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
    },
  );

  it('RF-08 / CA-32, RNF-10 / CA-12: depois de aprovar o único item da página 2, a recarga vazia leva à última página que existe, trocando a entrada do histórico, e mostra os itens', async () => {
    const restantes = Array.from({ length: 20 }, (_, i) => organizacao(i + 1));
    let aprovada = false;
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) => {
      if (!aprovada) {
        return page === 1
          ? pagina([TRAVESSIA], { numero: 1, totalPaginas: 2, totalElementos: 21 })
          : pagina(restantes, { numero: 0, totalPaginas: 2, totalElementos: 21 });
      }
      return page === 1 ? pagina([], { numero: 1, totalPaginas: 1, totalElementos: 20 }) : pagina(restantes, { numero: 0, totalPaginas: 1, totalElementos: 20 });
    });
    organizacaoService.aprovar.mockImplementation(async () => {
      aprovada = true;
      return { ...TRAVESSIA, status: 'APROVADA' };
    });
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?pagina=2');
    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();

    const janela = await abrirAprovacao(user);
    await preencherAprovacao(user, janela);
    await enviarAprovacao(user, janela);

    expect(primeiro(await screen.findAllByText('Organização 1'))).toBeInTheDocument();
    expect(['1', null]).toContain(parametrosDoEndereco().get('pagina'));
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 }));
    expect(filtro()).toHaveDisplayValue('Pendente');
    expect(screen.queryByText('Página 2 de 2')).not.toBeInTheDocument();
  });

  it('RF-08 / CA-32, RNF-10 / CA-12: o endereço com pagina=9 e 2 páginas mostra a última, trocando a entrada do histórico, com 2 chamadas à API', async () => {
    const todas = Array.from({ length: 25 }, (_, i) => organizacao(i + 1));
    organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(todas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 25 }),
    );
    renderizar('/admin/organizacoes?pagina=9');

    expect(primeiro(await screen.findAllByText('Organização 21'))).toBeInTheDocument();
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    expect(parametrosDoEndereco().get('pagina')).toBe('2');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(organizacaoService.listar.mock.calls.map(([parametros]) => parametros.page)).toEqual([8, 1]);
  });

  // /gate rodada 10: a troca de página no endereço levava o foco ao "Página X de Y" da lista antiga; com 21, o Pagination sai e o
  // foco cai no body; com 41, fica em "Página 2 de 2", no fim da lista
  it.each([21, 41])(
    'RF-08 / CA-28, CA-32, RNF-10 / CA-4: depois de decidir o último item da última página, o foco termina no título, com o aviso abaixo dele, e nunca no body (%s)',
    async (total) => {
      const ultima = Math.floor((total - 1) / 20); // índice da página com o único item
      const restantes = Array.from({ length: total - 1 }, (_, i) => organizacao(i + 1));
      const fatia = (page) => restantes.slice(page * 20, page * 20 + 20);
      let aprovada = false;
      organizacaoService.listar.mockImplementation(async ({ page = 0 } = {}) => {
        if (!aprovada) {
          const extra = { numero: page, totalPaginas: ultima + 1, totalElementos: total };
          return page === ultima ? pagina([TRAVESSIA], extra) : pagina(fatia(page), extra);
        }
        return pagina(page >= ultima ? [] : fatia(page), { numero: page, totalPaginas: ultima, totalElementos: total - 1 });
      });
      organizacaoService.aprovar.mockImplementation(async () => {
        aprovada = true;
        return { ...TRAVESSIA, status: 'APROVADA' };
      });
      const user = userEvent.setup();
      renderizar(`/admin/organizacoes?pagina=${ultima + 1}`);
      expect(await screen.findByText(`Página ${ultima + 1} de ${ultima + 1}`)).toBeInTheDocument();

      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela);
      await enviarAprovacao(user, janela);

      // a lista nova (a última página que existe) já está na tela
      const primeiraDaNova = `Organização ${(ultima - 1) * 20 + 1}`;
      expect(primeiro(await screen.findAllByText(primeiraDaNova))).toBeInTheDocument();
      expect(screen.queryByText(`Página ${ultima + 1} de ${ultima + 1}`)).not.toBeInTheDocument();
      const titulo = screen.getByRole('heading', { level: 1, name: TITULO });
      await waitFor(() => expect(titulo).toHaveFocus());
      expect(document.activeElement).not.toBe(document.body);
      const aviso = primeiro(await screen.findAllByText(APROVADA_MSG));
      expect(segue(titulo, aviso)).toBe(true);
      expect(historicos(primeiraDaNova).some((link) => segue(aviso, link))).toBe(true);
    },
  );

  describe('foco depois de Tentar de novo na janela de aprovação (RNF-10 / CA-4; RF-08 / CA-20)', () => {
    async function janelaComFalha(user) {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      renderizar();
      await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar Coletivo Travessia' })));
      const janela = await screen.findByRole('dialog', { name: "Aprovar a organização 'Coletivo Travessia'" });
      await within(janela).findByRole('button', { name: 'Tentar de novo' });
      return janela;
    }

    it('RNF-10 / CA-4, RF-08 / CA-20: depois de Tentar de novo, o foco fica dentro da janela, no título enquanto carrega e dentro dela quando o conteúdo chega, nunca no body', async () => {
      const segunda = pendente();
      organizacaoService.consultarAnalise.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockReturnValueOnce(segunda.promessa);
      const user = userEvent.setup();
      const janela = await janelaComFalha(user);
      const titulo = within(janela).getByRole('heading', { name: "Aprovar a organização 'Coletivo Travessia'" });

      await user.click(within(janela).getByRole('button', { name: 'Tentar de novo' }));

      await waitFor(() => expect(organizacaoService.consultarAnalise).toHaveBeenCalledTimes(2));
      expect(within(janela).getByText('Carregando...')).toBeInTheDocument();
      await waitFor(() => expect(document.activeElement).not.toBe(document.body));
      // o título da janela (ou a própria janela, que o tem como nome acessível)
      expect([titulo, janela]).toContain(document.activeElement);

      await act(async () => segunda.resolver(analise(TRAVESSIA)));

      await waitFor(() => expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled());
      expect(document.activeElement).not.toBe(document.body);
      expect(janela.contains(document.activeElement)).toBe(true);
    });

    it('RNF-10 / CA-4, RF-08 / CA-20: quando Tentar de novo falha outra vez, o foco vai ao novo Tentar de novo, dentro da janela', async () => {
      organizacaoService.consultarAnalise.mockRejectedValue(erroApi(0, MSG_REDE));
      const user = userEvent.setup();
      const janela = await janelaComFalha(user);

      await user.click(within(janela).getByRole('button', { name: 'Tentar de novo' }));

      await waitFor(() => expect(organizacaoService.consultarAnalise).toHaveBeenCalledTimes(2));
      await waitFor(() => expect(within(janela).getByRole('button', { name: 'Tentar de novo' })).toHaveFocus());
      expect(screen.getByRole('dialog')).toBe(janela);
    });
  });
});

describe('AdminOrganizacoesPage, /gate da fatia 4', () => {
  const original = Element.prototype.scrollIntoView;
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
  });

  // B1: o foco vai a "Ver histórico" (CA-28), mas o aviso fica abaixo do cartão; a tela rola até o conjunto para os dois ficarem visíveis
  it('RF-08 / CA-28, RNF-10 / CA-15: depois de rejeitar com o filtro Todos, a tela rola até a organização junto com "Organização rejeitada.", sem pegar a vizinha', async () => {
    organizacaoService.listar
      .mockResolvedValueOnce(pagina([TRAVESSIA, AURORA]))
      .mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO }, AURORA]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    const aviso = primeiro(await screen.findAllByText(REJEITADA_MSG));
    await waitFor(() => expect(historicos()).toContain(document.activeElement));
    const focado = document.activeElement;
    const vizinha = primeiro(historicos('Associação Nova Aurora'));
    await waitFor(() =>
      expect(Element.prototype.scrollIntoView.mock.contexts.some((alvo) => alvo.contains(aviso) && alvo.contains(focado) && !alvo.contains(vizinha))).toBe(true),
    );
  });

  it('RNF-10 / CA-14, RF-08 / CA-9: a janela de rejeitar com erro no motivo deixa o título da aba sem o prefixo Erro:, também depois de fechada com Esc', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'APROVADA' }]));
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    await screen.findAllByText('Coletivo Travessia');
    await user.click(primeiro(botoes('Rejeitar')));
    const janela = await screen.findByRole('dialog', { name: TITULO_REJEITAR('Coletivo Travessia') });

    await user.click(within(janela).getByRole('button', { name: 'Rejeitar organização' }));
    await waitFor(() => expect(within(janela).getByRole('textbox', { name: /^Motivo/ })).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Organizações · Tsugira');
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.title).toBe('Organizações · Tsugira'));
  });
});

// /gate da fatia 4, rodada 2: a janela de aprovação recusada na tela trata o título da aba como a de rejeitar; desde a decisão
// do usuário de 2026-12-05 (RNF-10 / CA-14), o título nunca leva o prefixo "Erro: "
describe('AdminOrganizacoesPage, título da aba com a janela de aprovação (RNF-10 / CA-14; RF-08 / CA-14)', () => {
  async function recusadaSemObservacao(user) {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    renderizar();
    const janela = await abrirAprovacao(user);
    await user.click(caixa(janela, CONFERENCIAS[0]));
    await enviarAprovacao(user, janela);
    await waitFor(() => expect(campoObservacao(janela)).toHaveAccessibleDescription(contem(ESCREVA_OBSERVACAO)));
    return janela;
  }

  it('RNF-10 / CA-14, RF-08 / CA-14: aprovar sem observação mostra a mensagem no campo e o título da aba fica sem o prefixo Erro:, também depois de corrigir', async () => {
    const user = userEvent.setup();
    const janela = await recusadaSemObservacao(user);

    expect(document.title).toBe('Organizações · Tsugira');
    expect(organizacaoService.aprovar).not.toHaveBeenCalled();

    await user.type(campoObservacao(janela), OBSERVACAO);

    await waitFor(() => expect(campoObservacao(janela)).not.toHaveAccessibleDescription(contem(ESCREVA_OBSERVACAO)));
    await waitFor(() => expect(document.title).toBe('Organizações · Tsugira'));
  });

  it('RNF-10 / CA-14, RF-08 / CA-19: a janela de aprovação com erro na observação deixa o título da aba sem o prefixo Erro:, também depois de fechada com Esc', async () => {
    const user = userEvent.setup();
    await recusadaSemObservacao(user);
    expect(document.title).toBe('Organizações · Tsugira');

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.title).toBe('Organizações · Tsugira'));
  });
});

describe('AdminOrganizacoesPage, lote de correções do /gate da fatia 5', () => {
  it('NBR 17225, RNF-02: o nome de cada organização é um h3 sob o h2 "Organizações" do título da lista', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    renderizar();

    const h3 = await screen.findByRole('heading', { level: 3, name: 'Coletivo Travessia' });
    const h2 = screen.getByRole('heading', { level: 2, name: 'Organizações' });
    expect(segue(h2, h3)).toBe(true);
  });
});

// Fatia 6 (UC-25, UC-26, UC-27, UC-44): filtro "Conta excluída", 409 de "já analisada" e CNPJ na janela de aprovação
describe('AdminOrganizacoesPage, fatia 6', () => {
  const SEM_RESPONSAVEL = organizacao(11, { nome: 'Instituto Ponte', status: 'APROVADA' });
  const COM_CNPJ = { ...TRAVESSIA, cnpj: '11222333000181' };

  describe('filtro "Conta excluída" (RF-08 / CA-33, RF-27 / CA-6)', () => {
    it('RF-08 / CA-33: a quinta opção do filtro, depois de "Rejeitada", fica no endereço e pede contaExcluida sem status', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([SEM_RESPONSAVEL]));
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Instituto Ponte');

      const opcoes = within(filtro()).getAllByRole('option').map((opcao) => opcao.textContent);
      expect(opcoes.indexOf('Conta excluída')).toBe(opcoes.indexOf('Rejeitada') + 1);
      await user.selectOptions(filtro(), 'Conta excluída');

      await waitFor(() => expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ contaExcluida: true, page: 0 })));
      expect(organizacaoService.listar.mock.lastCall[0].status).toBeUndefined();
      expect(parametrosDoEndereco().get('status')).toBe('CONTA_EXCLUIDA');
    });

    it('RF-08 / CA-33: o endereço com status=CONTA_EXCLUIDA abre o filtro e mostra cada organização só com "Ver histórico"', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([SEM_RESPONSAVEL]));
      renderizar('/admin/organizacoes?status=CONTA_EXCLUIDA');

      await screen.findAllByText('Instituto Ponte');
      expect(organizacaoService.listar).toHaveBeenCalledWith(expect.objectContaining({ contaExcluida: true, page: 0 }));
      expect(filtro()).toHaveDisplayValue('Conta excluída');
      expect(botoes('Aprovar', 'Instituto Ponte')).toHaveLength(0);
      expect(botoes('Rejeitar', 'Instituto Ponte')).toHaveLength(0);
      expect(historicos('Instituto Ponte').length).toBeGreaterThan(0);
      expect(document.body.textContent).not.toContain('Editada depois da aprovação');
    });

    // 1ª rodada do /gate da fatia 6: a data da exclusão (OrganizacaoResponse.contaExcluidaEm, UC-08 e UC-25) no lugar do status
    it('RF-08 / CA-33: no filtro Conta excluída, o cartão mostra Conta excluída em 04/12/2026 no lugar do status', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([{ ...SEM_RESPONSAVEL, contaExcluidaEm: '2026-12-04T15:30:00' }]));
      renderizar('/admin/organizacoes?status=CONTA_EXCLUIDA');

      await screen.findAllByText('Instituto Ponte');
      expect(statusNaLista('Conta excluída em 04/12/2026').length).toBeGreaterThan(0);
      expect(statusNaLista('Aprovada')).toHaveLength(0);
    });

    it('RF-08 / CA-33: sem contaExcluidaEm, o cartão mostra só Conta excluída', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([{ ...SEM_RESPONSAVEL, contaExcluidaEm: null }]));
      renderizar('/admin/organizacoes?status=CONTA_EXCLUIDA');

      await screen.findAllByText('Instituto Ponte');
      expect(statusNaLista('Conta excluída').length).toBeGreaterThan(0);
      expect(statusNaLista('Aprovada')).toHaveLength(0);
      expect(document.body.textContent).not.toMatch(/Conta excluída em/);
    });

    it('RF-08 / CA-33: sem organizações com a conta excluída, mostra "Nenhuma organização com a conta excluída."', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([]));
      renderizar('/admin/organizacoes?status=CONTA_EXCLUIDA');

      expect(await screen.findByText(VAZIA_CONTA_EXCLUIDA)).toBeInTheDocument();
    });
  });

  describe('409 de organização já analisada (RF-08 / CA-36)', () => {
    // a tela escolhe o tratamento pelo texto de cada 409: os dois têm de ser os mesmos do backend (1ª rodada do /gate da fatia 6)
    it('RF-08 / CA-34, CA-36, RS-15: os textos dos dois 409 da análise são os mesmos do backend', () => {
      const fontes = readdirSync(BACKEND, { recursive: true })
        .filter((arquivo) => String(arquivo).endsWith('.java'))
        .map((arquivo) => readFileSync(join(BACKEND, String(arquivo)), 'utf8'))
        .join('\n');

      expect(fontes).toContain(`"${JA_ANALISADA}"`);
      expect(fontes).toContain(`"${DADOS_MUDARAM}"`);
    });

    it('RF-08 / CA-36, CA-34: a rejeição com 409 pede a lista de novo, com o mesmo filtro e a mesma página, e avisa junto da organização, com o foco', async () => {
      const resposta = (conteudo) => pagina(conteudo, { numero: 1, totalPaginas: 2, totalElementos: 22 });
      organizacaoService.listar
        .mockResolvedValueOnce(resposta([TRAVESSIA, AURORA]))
        .mockResolvedValue(resposta([{ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO }, AURORA]));
      organizacaoService.rejeitar.mockRejectedValue(erroApi(409, JA_ANALISADA));
      const user = userEvent.setup();
      renderizar('/admin/organizacoes?status=TODOS&pagina=2');
      await screen.findAllByText('Coletivo Travessia');

      await rejeitarCom(user, MOTIVO);

      await waitFor(() => expect(organizacaoService.listar).toHaveBeenCalledTimes(2));
      organizacaoService.listar.mock.calls.forEach(([parametros]) => {
        expect(parametros).toEqual(expect.objectContaining({ page: 1 }));
        expect(parametros?.status).toBeUndefined();
      });
      const aviso = primeiro((await screen.findAllByRole('alert')).filter((a) => textoDe(a).includes(JA_ANALISADA_TELA)));
      expect(aviso).toBeDefined();
      expect(historicos().some((link) => segue(link, aviso))).toBe(true);
      expect(historicos('Associação Nova Aurora').some((link) => segue(aviso, link))).toBe(true);
      await waitFor(() => expect(aviso).toHaveFocus());
      expect(screen.queryByText(REJEITADA_MSG)).not.toBeInTheDocument();
    });

    it('RF-08 / CA-36: a aprovação com 409 fecha a janela, pede a lista de novo e, se a organização saiu do filtro, avisa abaixo do título da lista', async () => {
      organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA, AURORA])).mockResolvedValue(pagina([AURORA]));
      organizacaoService.aprovar.mockRejectedValue(erroApi(409, JA_ANALISADA));
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela);
      await enviarAprovacao(user, janela);

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      await waitFor(() => expect(organizacaoService.listar).toHaveBeenCalledTimes(2));
      expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'PENDENTE', page: 0 }));
      const aviso = primeiro((await screen.findAllByRole('alert')).filter((a) => textoDe(a).includes(JA_ANALISADA_TELA)));
      const tituloDaLista = screen.getByRole('heading', { level: 2, name: /Organizações/ });
      expect(segue(tituloDaLista, aviso)).toBe(true);
      expect(historicos('Associação Nova Aurora').some((link) => segue(aviso, link))).toBe(true);
      await waitFor(() => expect(aviso).toHaveFocus());
      expect(screen.queryByText(APROVADA_MSG)).not.toBeInTheDocument();
    });

    it('RF-08 / CA-36, CA-23: o 409 de dados alterados continua dentro da janela, sem recarregar a lista', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      organizacaoService.aprovar.mockRejectedValue(erroApi(409, DADOS_MUDARAM));
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela);
      await enviarAprovacao(user, janela);

      expect(await within(janela).findByRole('alert')).toHaveTextContent(DADOS_MUDARAM);
      expect(screen.getByRole('dialog')).toBe(janela);
      expect(organizacaoService.listar).toHaveBeenCalledOnce();
      expect(document.body.textContent).not.toContain(JA_ANALISADA_TELA);
    });
  });

  describe('CNPJ na janela de aprovação (RF-08 / CA-37 a CA-39, RS-52)', () => {
    it('RF-08 / CA-37: com CNPJ, a janela mostra "CNPJ informado: 11.222.333/0001-81" e, por último, a quinta caixa, desmarcada', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([COM_CNPJ]));
      organizacaoService.consultarAnalise.mockResolvedValue(analise(COM_CNPJ, { cnpjsRepetidos: [] }));
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);

      expect(textoDe(janela)).toContain('CNPJ informado: 11.222.333/0001-81');
      const caixas = within(grupo(janela)).getAllByRole('checkbox');
      expect(caixas).toHaveLength(5);
      expect(caixas.at(-1)).toHaveAccessibleName(CAIXA_CNPJ);
      expect(caixas.at(-1)).not.toBeChecked();
      expect(textoDe(janela)).not.toContain(SEM_CNPJ);
    });

    it('RF-08 / CA-37: sem CNPJ, a janela mostra "Esta organização não informou CNPJ." e a caixa do CNPJ não aparece', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
      organizacaoService.consultarAnalise.mockResolvedValue(analise({ ...TRAVESSIA, cnpj: null }, { cnpjsRepetidos: [] }));
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);

      expect(within(janela).getByText(SEM_CNPJ)).toBeInTheDocument();
      expect(within(grupo(janela)).getAllByRole('checkbox')).toHaveLength(4);
      expect(within(janela).queryByRole('checkbox', { name: CAIXA_CNPJ })).not.toBeInTheDocument();
    });

    it('RF-08 / CA-38, RS-48: com CNPJ repetido, a janela avisa junto do CNPJ, sem impedir aprovar', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([{ ...AURORA, cnpj: '11222333000262' }]));
      organizacaoService.consultarAnalise.mockResolvedValue(
        analise({ ...AURORA, cnpj: '11222333000262' }, { cnpjsRepetidos: [{ nome: 'Coletivo Travessia', status: 'APROVADA' }] }),
      );
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user, 'Associação Nova Aurora');

      expect(textoDe(janela)).toContain(CNPJ_REPETIDO);
      expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled();
    });

    it('RF-08 / CA-38: com mais de uma organização repetida, cita todas, separadas por vírgula', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([{ ...AURORA, cnpj: '11222333000181' }]));
      organizacaoService.consultarAnalise.mockResolvedValue(
        analise(
          { ...AURORA, cnpj: '11222333000181' },
          {
            cnpjsRepetidos: [
              { nome: 'Coletivo Travessia', status: 'APROVADA' },
              { nome: 'Rede Recomeço', status: 'PENDENTE' },
            ],
          },
        ),
      );
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user, 'Associação Nova Aurora');

      expect(textoDe(janela)).toContain('Coletivo Travessia (Aprovada), Rede Recomeço (Pendente)');
    });

    it('RF-08 / CA-37, RS-52, RS-17: só a caixa do CNPJ marcada mostra "Marque pelo menos um item além do CNPJ." e não chama a API', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([COM_CNPJ]));
      organizacaoService.consultarAnalise.mockResolvedValue(analise(COM_CNPJ, { cnpjsRepetidos: [] }));
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela, { marcar: [CAIXA_CNPJ] });
      await enviarAprovacao(user, janela);

      expect(await within(janela).findByText(SO_CNPJ)).toBeInTheDocument();
      expect(organizacaoService.aprovar).not.toHaveBeenCalled();
    });

    it('RF-08 / CA-37, RS-52: aprovada com a caixa do CNPJ, envia CNPJ_CONFERIDO junto das outras conferências', async () => {
      organizacaoService.listar.mockResolvedValueOnce(pagina([COM_CNPJ])).mockResolvedValue(pagina([{ ...COM_CNPJ, status: 'APROVADA' }]));
      organizacaoService.consultarAnalise.mockResolvedValue(analise(COM_CNPJ, { cnpjsRepetidos: [] }));
      organizacaoService.aprovar.mockResolvedValue({ ...COM_CNPJ, status: 'APROVADA' });
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela, { marcar: [CONFERENCIAS[1], CAIXA_CNPJ] });
      await enviarAprovacao(user, janela);

      await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenCalledOnce());
      const [id, dados] = organizacaoService.aprovar.mock.calls[0];
      expect(id).toBe(7);
      expect([...dados.conferencias].sort()).toEqual(['CNPJ_CONFERIDO', 'CONTATO']);
    });

    it('RF-08 / CA-39: o 409 de CNPJ já conferido aparece dentro da janela, com o foco, e mantém as caixas e a observação, sem refazer a consulta', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([COM_CNPJ]));
      organizacaoService.consultarAnalise.mockResolvedValue(analise(COM_CNPJ, { cnpjsRepetidos: [] }));
      organizacaoService.aprovar.mockRejectedValue(erroApi(409, CNPJ_JA_CONFERIDO));
      const user = userEvent.setup();
      renderizar();

      const janela = await abrirAprovacao(user);
      await preencherAprovacao(user, janela, { marcar: [CONFERENCIAS[0], CAIXA_CNPJ] });
      await enviarAprovacao(user, janela);

      const alerta = await within(janela).findByRole('alert');
      expect(alerta).toHaveTextContent(CNPJ_JA_CONFERIDO);
      await waitFor(() => expect(alerta).toHaveFocus());
      expect(caixa(janela, CONFERENCIAS[0])).toBeChecked();
      expect(caixa(janela, CAIXA_CNPJ)).toBeChecked();
      expect(campoObservacao(janela)).toHaveValue(OBSERVACAO);
      expect(screen.getByRole('dialog')).toBe(janela);
      expect(organizacaoService.consultarAnalise).toHaveBeenCalledOnce();
      expect(organizacaoService.listar).toHaveBeenCalledOnce();
    });
  });
});

// cidade pela lista do IBGE (RF-08 / CA-40; UC-25, UC-44): a marca cidadeForaDaLista vem pronta do servidor; a lista e a janela de análise só
// a mostram, como texto, junto da cidade e da UF. O aviso não impede decidir nem acrescenta ação sobre a cidade.
describe('AdminOrganizacoesPage, cidade fora da lista do IBGE (RF-08 / CA-40; RS-48)', () => {
  const FORA_DA_LISTA = 'Cidade fora da lista do IBGE.';
  const ANTIGA = { ...TRAVESSIA, cidade: 'Recif', cidadeForaDaLista: true };
  const COM_CODIGO = { ...AURORA, cidadeForaDaLista: false };
  const SEM_MARCA = organizacao(9, { nome: 'Rede Recomeço' });
  // a linha (tabela) ou o cartão (celular) de cada aviso
  const lugarDe = (elemento) => elemento.closest('tr, li, article');

  it('RS-48: a lista e a janela do ADMIN avisam a cidade fora da lista do IBGE', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([ANTIGA, COM_CODIGO, SEM_MARCA]));
    organizacaoService.consultarAnalise.mockImplementation(async (id) => analise(id === 7 ? ANTIGA : COM_CODIGO));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    const avisos = screen.getAllByText(FORA_DA_LISTA);
    expect(avisos.length).toBeGreaterThan(0);
    for (const aviso of avisos) {
      expect(textoDe(lugarDe(aviso))).toContain('Coletivo Travessia');
      expect(textoDe(lugarDe(aviso))).toContain('Recif');
    }

    const janela = await abrirAprovacao(user);
    expect(within(janela).getByText(FORA_DA_LISTA)).toBeInTheDocument();
    expect(within(janela).getByRole('button', { name: 'Aprovar' })).toBeEnabled();
    expect(within(janela).queryByRole('textbox', { name: /Cidade/ })).not.toBeInTheDocument();
    expect(within(janela).queryByRole('combobox', { name: /Cidade/ })).not.toBeInTheDocument();
    expect(textoDe(document.body)).not.toMatch(/verificad/i);
  });

  it('RF-08 / CA-40: com cidadeForaDaLista falso ou ausente, nem a lista nem a janela mostram o aviso, nem "verificada" junto da cidade', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([COM_CODIGO, SEM_MARCA]));
    organizacaoService.consultarAnalise.mockImplementation(async (id) => analise(id === 8 ? COM_CODIGO : SEM_MARCA));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Associação Nova Aurora');

    expect(screen.queryByText(FORA_DA_LISTA)).not.toBeInTheDocument();
    const janela = await abrirAprovacao(user, 'Associação Nova Aurora');
    expect(within(janela).queryByText(FORA_DA_LISTA)).not.toBeInTheDocument();
    expect(textoDe(document.body)).not.toMatch(/verificad/i);
  });

  it('RF-08 / CA-40: o aviso não impede rejeitar e não acrescenta ação sobre a cidade na lista', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([ANTIGA]));
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    expect(botoes('Aprovar').length).toBeGreaterThan(0);
    expect(botoes('Rejeitar').length).toBeGreaterThan(0);
    expect(screen.queryAllByRole('button', { name: /cidade/i })).toHaveLength(0);
    expect(screen.queryAllByRole('link', { name: /cidade/i })).toHaveLength(0);
  });
});

// Fase 6, item 1 de cenarios/fase-6.md (RF-08 / CA-25 e CA-27 revistos, RS-15; UC-25 e UC-43): a REJEITADA só com o status e "Ver histórico";
// a PENDENTE que voltou da rejeição mantém "Rejeitada antes em..."; "Ver histórico" leva state.status
describe('AdminOrganizacoesPage, Fase 6 (RF-08 / CA-25, CA-27; RS-15)', () => {
  const MOTIVO_AURORA = 'Documentos de outra entidade apresentados no cadastro.';
  const DE_VOLTA = {
    ...TRAVESSIA,
    status: 'PENDENTE',
    ultimaDecisao: { decisao: 'REJEITADA', decididoEm: '2026-11-25T14:15:00', motivo: MOTIVO_ESCOPO },
  };
  const AURORA_REJEITADA = {
    ...AURORA,
    status: 'REJEITADA',
    motivoRejeicao: MOTIVO_AURORA,
    ultimaDecisao: { decisao: 'REJEITADA', decididoEm: '2026-11-26T10:00:00', motivo: MOTIVO_AURORA },
  };

  it('RF-08 / CA-25, RS-15: a PENDENTE que já foi rejeitada mostra a rejeição anterior na linha e na janela de aprovação, e a REJEITADA mostra só o status', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([DE_VOLTA, AURORA_REJEITADA]));
    organizacaoService.consultarAnalise.mockResolvedValue(analise(DE_VOLTA));
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');

    await screen.findAllByText('Associação Nova Aurora');
    // a PENDENTE em nova análise: a rejeição anterior à vista, para o ADMIN conferir antes de aprovar
    expect(textoDe(document.body)).toContain(REJEITADA_ANTES);
    // a REJEITADA: só o status e "Ver histórico"; a data e o motivo dela ficam só no histórico
    expect(statusNaLista('Rejeitada').length).toBeGreaterThan(0);
    expect(historicos('Associação Nova Aurora').length).toBeGreaterThan(0);
    expect(textoDe(document.body)).not.toContain(MOTIVO_AURORA);
    expect(textoDe(document.body)).not.toContain('26/11/2026');
    expect(textoDe(document.body)).not.toContain(VOLTA_PARA_ANALISE);

    const janela = await abrirAprovacao(user);
    expect(textoDe(janela)).toContain(REJEITADA_ANTES);
  });

  it.each([
    ['Associação Nova Aurora', 'REJEITADA', '8'],
    ['Coletivo Travessia', 'PENDENTE', '7'],
  ])('RF-08 / CA-25, CA-17: "Ver histórico" de %s leva o status (%s) no estado da navegação, junto do nome, e nada no endereço', async (nome, status, id) => {
    organizacaoService.listar.mockResolvedValue(pagina([DE_VOLTA, AURORA_REJEITADA]));
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    await screen.findAllByText(nome);

    await user.click(historicos(nome).at(-1));

    expect(await screen.findByText(`Histórico da organização ${id}`)).toBeInTheDocument();
    expect(screen.getByText(`Nome no estado: ${nome}`)).toBeInTheDocument();
    expect(screen.getByText(`Status no estado: ${status}`)).toBeInTheDocument();
    expect(roteador.state.location.search).toBe('');
  });

  it('RF-08 / CA-25, CA-28: depois de rejeitar, a linha da organização não ganha data nem motivo; o aviso fica junto dela e o foco vai a "Ver histórico"', async () => {
    const recemRejeitada = {
      ...TRAVESSIA,
      status: 'REJEITADA',
      motivoRejeicao: MOTIVO,
      ultimaDecisao: { decisao: 'REJEITADA', decididoEm: '2026-12-06T09:00:00', motivo: MOTIVO },
    };
    organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA, AURORA])).mockResolvedValue(pagina([recemRejeitada, AURORA]));
    organizacaoService.rejeitar.mockResolvedValue(recemRejeitada);
    const user = userEvent.setup();
    renderizar('/admin/organizacoes?status=TODOS');
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    const aviso = primeiro(await screen.findAllByText(REJEITADA_MSG));
    expect(historicos().some((link) => segue(link, aviso))).toBe(true);
    await waitFor(() => expect(historicos()).toContain(document.activeElement));
    expect(textoDe(document.body)).not.toContain('06/12/2026');
    expect(textoDe(document.body)).not.toMatch(/Rejeitada (antes )?em/);
    expect(textoDe(document.body)).not.toContain(VOLTA_PARA_ANALISE);
  });
});
