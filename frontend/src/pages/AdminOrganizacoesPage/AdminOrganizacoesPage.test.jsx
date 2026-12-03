import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

const organizacaoService = vi.hoisted(() => ({ listar: vi.fn(), aprovar: vi.fn(), rejeitar: vi.fn() }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));

import AdminOrganizacoesPage from './AdminOrganizacoesPage';

const TITULO = 'Organizações';
const VAZIA_SEM_FILTRO = 'Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar.';
const VAZIA_COM_FILTRO = 'Nenhuma organização com esse status. Escolha outro status para ver as demais.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const CONFIRMAR_REJEICAO = "Rejeitar a organização 'Coletivo Travessia'? As oportunidades dela deixam de aparecer na busca.";
const MOTIVO_OBRIGATORIO = 'Informe o motivo da rejeição.';
const MOTIVO = 'Atuação fora do escopo da plataforma.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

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
  ...extra,
});
const TRAVESSIA = organizacao(7, { nome: 'Coletivo Travessia', link: 'https://exemplo.org', criadoEm: '2026-12-31T09:30:00' });
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});

// abaixo de 768 px, cartões; a partir daí, tabela (RF-08 / CA-12): o jsdom não aplica CSS, e a página pode ter as duas
// marcações no documento. Por isso os testes pegam o primeiro elemento de cada organização e nunca contam por linha.
const primeiro = (lista) => lista[0];
// textos de status fora do filtro (o <select> também tem "Pendente", "Aprovada" e "Rejeitada")
const statusNaLista = (texto) => screen.queryAllByText(texto).filter((elemento) => elemento.tagName !== 'OPTION');
const filtro = () => screen.getByLabelText(/^Status/);

let roteador;
function renderizar(entrada = '/admin/organizacoes') {
  roteador = createMemoryRouter([{ path: '/admin/organizacoes', element: <AdminOrganizacoesPage /> }], { initialEntries: [entrada] });
  return render(<RouterProvider router={roteador} />);
}

// RF-08: o ADMIN escolhe "Rejeitar", informa o motivo e envia
async function rejeitarCom(user, motivo) {
  await user.click(primeiro(screen.getAllByRole('button', { name: 'Rejeitar' })));
  const campoMotivo = primeiro(await screen.findAllByLabelText(/^Motivo da rejeição/));
  if (motivo) await user.type(campoMotivo, motivo);
  await user.click(primeiro(screen.getAllByRole('button', { name: 'Enviar rejeição' })));
  return campoMotivo;
}

beforeEach(() => vi.resetAllMocks());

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

  it('RF-08 / CA-10: sem organização cadastrada e sem filtro, mostra a orientação de lista vazia', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([]));
    renderizar();

    expect(await screen.findByText(VAZIA_SEM_FILTRO)).toBeInTheDocument();
    expect(organizacaoService.listar.mock.calls[0][0]?.status).toBeFalsy();
    expect(screen.queryByText(VAZIA_COM_FILTRO)).not.toBeInTheDocument();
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
    expect(screen.queryByText(VAZIA_SEM_FILTRO)).not.toBeInTheDocument();
    expect(organizacaoService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'REJEITADA', page: 0 }));
    // o filtro fica no endereço (RNF-10 / CA-12)
    expect(new URLSearchParams(roteador.state.location.search).get('status')).toBe('REJEITADA');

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

  it('RF-08 / CA-2: "Aprovar" chama a aprovação da organização e o status passa a "Aprovada"', async () => {
    organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA])).mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'APROVADA' }]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar();

    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));

    expect(organizacaoService.aprovar).toHaveBeenCalledOnce();
    expect(organizacaoService.aprovar).toHaveBeenCalledWith(7);
    await waitFor(() => expect(statusNaLista('Aprovada').length).toBeGreaterThan(0));
    expect(statusNaLista('Pendente')).toHaveLength(0);
  });

  it('erro: a resposta de erro da aprovação (404) aparece na tela', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockRejectedValue(erroApi(404, 'Organização não encontrada.'));
    const user = userEvent.setup();
    renderizar();

    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));

    expect(await screen.findByText('Organização não encontrada.')).toBeInTheDocument();
  });

  it('RF-08 / CA-4: rejeitar organização pendente com motivo envia o motivo, sem confirmação, e o status passa a "Rejeitada"', async () => {
    organizacaoService.listar.mockResolvedValueOnce(pagina([TRAVESSIA])).mockResolvedValue(pagina([{ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO }]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    // organização pendente não pede a confirmação (RF-08 / CA-9)
    expect(screen.queryByText(contem("Rejeitar a organização 'Coletivo Travessia'?"))).not.toBeInTheDocument();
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

  describe('confirmação antes de rejeitar organização aprovada (RF-08 / CA-9, RNF-09 regra 6)', () => {
    const APROVADA = { ...TRAVESSIA, status: 'APROVADA' };

    it('RF-08 / CA-9: rejeitar organização aprovada abre a janela de confirmação; "Cancelar" não chama a API e ela continua "Aprovada"', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([APROVADA]));
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      await rejeitarCom(user, MOTIVO);

      const janela = await screen.findByRole('dialog');
      expect(janela.textContent.replace(/\s+/g, ' ')).toContain(CONFIRMAR_REJEICAO);
      expect(within(janela).getByRole('button', { name: 'Rejeitar' })).toBeInTheDocument();

      await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
      expect(statusNaLista('Aprovada').length).toBeGreaterThan(0);
    });

    it('RF-08 / CA-9: na janela, "Rejeitar" envia a rejeição com o motivo', async () => {
      organizacaoService.listar.mockResolvedValueOnce(pagina([APROVADA])).mockResolvedValue(pagina([{ ...APROVADA, status: 'REJEITADA', motivoRejeicao: MOTIVO }]));
      organizacaoService.rejeitar.mockResolvedValue({ ...APROVADA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      await rejeitarCom(user, MOTIVO);
      expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Rejeitar' }));

      await waitFor(() => expect(organizacaoService.rejeitar).toHaveBeenCalledWith(7, { motivo: MOTIVO }));
      expect(organizacaoService.rejeitar).toHaveBeenCalledOnce();
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('RF-08 / CA-9: Esc fecha a janela sem chamar a API', async () => {
      organizacaoService.listar.mockResolvedValue(pagina([APROVADA]));
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText('Coletivo Travessia');

      await rejeitarCom(user, MOTIVO);
      await screen.findByRole('dialog');
      await user.keyboard('{Escape}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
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
      // duas organizações: pelo menos um "Aprovar" e um "Rejeitar" para cada uma
      expect(screen.getAllByRole('button', { name: 'Aprovar' }).length).toBeGreaterThanOrEqual(2);
      expect(screen.getAllByRole('button', { name: 'Rejeitar' }).length).toBeGreaterThanOrEqual(2);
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

// RNF-10 / CA-15: o resultado de aprovar ou rejeitar vai num aviso passageiro, que não recebe o foco;
// o erro de uma ação continua no Alert, com o foco (RNF-10 / CA-4)
describe('AdminOrganizacoesPage, aviso passageiro (RNF-10 / CA-15)', () => {
  const APROVADA_MSG = 'Organização aprovada.';
  const REJEITADA_MSG = 'Organização rejeitada.';

  afterEach(() => vi.useRealTimers());

  const avisoCom = (texto) => screen.getByText(texto).closest('[role="status"]');
  // o aviso é o elemento que reúne a mensagem, o botão "Fechar aviso" e a barra (classes.md, Toast)
  const focoForaDoAviso = (texto) => {
    const mensagem = avisoCom(texto);
    expect(mensagem).not.toHaveFocus();
    expect(mensagem.parentElement.contains(document.activeElement)).toBe(false);
  };

  it('RNF-10 / CA-15, RF-08 / CA-2: aprovar mostra Organização aprovada. num aviso passageiro, sem tirar o foco do lugar', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar();

    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));

    expect(await screen.findByText(APROVADA_MSG)).toBeInTheDocument();
    expect(avisoCom(APROVADA_MSG)).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
    focoForaDoAviso(APROVADA_MSG);
    expect(statusNaLista('Aprovada').length).toBeGreaterThan(0);
  });

  it('RNF-10 / CA-15, RF-08 / CA-4: rejeitar mostra Organização rejeitada. num aviso passageiro, sem tirar o foco do lugar', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    expect(await screen.findByText(REJEITADA_MSG)).toBeInTheDocument();
    expect(avisoCom(REJEITADA_MSG)).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
    focoForaDoAviso(REJEITADA_MSG);
    expect(screen.queryByText(APROVADA_MSG)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-15: uma nova decisão com o aviso aberto mostra o resultado dela por mais 5 s', async () => {
    // o relógio simulado anda junto com o real, para o findBy e o userEvent funcionarem; os saltos são explícitos
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const OUTRA = organizacao(8, { nome: 'Rede Recomeço' });
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA, OUTRA]));
    organizacaoService.aprovar.mockImplementation(async (id) => ({ ...(id === 7 ? TRAVESSIA : OUTRA), status: 'APROVADA' }));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderizar();

    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));
    await screen.findByText(APROVADA_MSG);
    act(() => vi.advanceTimersByTime(3000));

    // "Aprovar" some da organização aprovada: o primeiro que sobra é o da outra
    await user.click(primeiro(screen.getAllByRole('button', { name: 'Aprovar' })));
    await waitFor(() => expect(organizacaoService.aprovar).toHaveBeenLastCalledWith(8));
    await screen.findByText(APROVADA_MSG);

    // o primeiro aviso fecharia 2 s depois da segunda decisão; o novo conta 5 s a partir dela
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByText(APROVADA_MSG)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText(APROVADA_MSG)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-15: Fechar aviso fecha Organização aprovada. na hora e leva o foco ao título principal da tela', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockResolvedValue({ ...TRAVESSIA, status: 'APROVADA' });
    const user = userEvent.setup();
    renderizar();
    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));
    await screen.findByText(APROVADA_MSG);

    await user.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText(APROVADA_MSG)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toHaveFocus();
  });

  it('RNF-10 / CA-15, RNF-10 / CA-4: o erro de uma ação continua no Alert, com o foco, sem aviso passageiro', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockRejectedValue(erroApi(404, 'Organização não encontrada.'));
    const user = userEvent.setup();
    renderizar();

    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));

    const erro = await screen.findByRole('alert');
    expect(erro).toHaveTextContent('Organização não encontrada.');
    await waitFor(() => expect(erro).toHaveFocus());
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
    expect(screen.queryByText(APROVADA_MSG)).not.toBeInTheDocument();
  });
});

// O jsdom não aplica a "focus fixup rule" do HTML: no navegador, o elemento com foco que fica desabilitado (botão com
// aria-busy, RNF-09 / CA-2) perde o foco para o body. O observador reproduz isso, para o teste ver o que a pessoa vê.
function focoComoNoNavegador() {
  const observador = new MutationObserver((registros) => {
    if (registros.some((registro) => registro.oldValue === null && registro.target === document.activeElement)) document.activeElement.blur();
  });
  observador.observe(document.body, { subtree: true, attributeFilter: ['disabled'], attributeOldValue: true });
  return () => observador.disconnect();
}

// Correções do portão de qualidade da fatia 2
describe('AdminOrganizacoesPage, portão da fatia 2', () => {
  const APROVADA = { ...TRAVESSIA, status: 'APROVADA' };
  // o cartão e a linha da tabela estão no documento: o foco vale em qualquer um dos dois botões com esse nome
  async function focoEm(nome) {
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    expect(screen.getAllByRole('button', { name: nome })).toContain(document.activeElement);
  }

  let desligar;
  beforeEach(() => {
    desligar = focoComoNoNavegador();
  });
  afterEach(() => desligar());

  it('RNF-10 / CA-8: "Carregando..." é anunciado por leitor de tela (role="status")', async () => {
    organizacaoService.listar.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RNF-10 / CA-4, CA-15, RF-08 / CA-2: depois de Aprovar, o foco não cai no body: vai a "Rejeitar", a ação que restou', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.aprovar.mockResolvedValue(APROVADA);
    const user = userEvent.setup();
    renderizar();

    await user.click(primeiro(await screen.findAllByRole('button', { name: 'Aprovar' })));

    await waitFor(() => expect(statusNaLista('Aprovada').length).toBeGreaterThan(0));
    await focoEm('Rejeitar');
  });

  it('RNF-10 / CA-4, CA-15, RF-08 / CA-4: depois de Rejeitar com sucesso, o foco não cai no body: vai a "Aprovar", a ação que restou', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    organizacaoService.rejeitar.mockResolvedValue({ ...TRAVESSIA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);

    await waitFor(() => expect(statusNaLista('Rejeitada').length).toBeGreaterThan(0));
    await focoEm('Aprovar');
  });

  it('RNF-10 / CA-4, CA-15, RF-08 / CA-9: depois de confirmar "Rejeitar" na janela, o foco não cai no body: vai a "Aprovar"', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([APROVADA]));
    organizacaoService.rejeitar.mockResolvedValue({ ...APROVADA, status: 'REJEITADA', motivoRejeicao: MOTIVO });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    await rejeitarCom(user, MOTIVO);
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Rejeitar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(statusNaLista('Rejeitada').length).toBeGreaterThan(0));
    await focoEm('Aprovar');
  });

  it('RNF-10 / CA-4, RF-08 / CA-3: "Cancelar" no motivo fecha o campo e devolve o foco a "Rejeitar", que o abriu', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    await user.click(primeiro(screen.getAllByRole('button', { name: 'Rejeitar' })));
    await screen.findAllByLabelText(/^Motivo da rejeição/);

    await user.click(primeiro(screen.getAllByRole('button', { name: 'Cancelar' })));

    await waitFor(() => expect(screen.queryAllByLabelText(/^Motivo da rejeição/)).toHaveLength(0));
    await focoEm('Rejeitar');
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-4, CA-14, RF-08 / CA-3: motivo recusado pela tela leva o foco ao campo "Motivo da rejeição" e põe "Erro: " no título da aba', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');

    const campoMotivo = await rejeitarCom(user, '');

    await waitFor(() => expect(campoMotivo).toHaveAccessibleDescription(contem(MOTIVO_OBRIGATORIO)));
    await waitFor(() => expect(campoMotivo).toHaveFocus());
    await waitFor(() => expect(document.title).toBe('Erro: Organizações · Tsugira'));
    expect(organizacaoService.rejeitar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-13: motivo "ab" mostra a mensagem ao sair do campo; ficando válido enquanto digita, ela some', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    await user.click(primeiro(screen.getAllByRole('button', { name: 'Rejeitar' })));
    const campoMotivo = primeiro(await screen.findAllByLabelText(/^Motivo da rejeição/));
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
  let desligar;
  beforeEach(() => {
    desligar = focoComoNoNavegador();
  });
  afterEach(() => desligar());

  // W3C ARIA22: o leitor de tela só anuncia mudança numa região viva que já estava na página; uma região que nasce junto com
  // o texto pode ficar muda. Por isso a mesma região role="status" fica no DOM (vazia depois de carregar) e recebe o texto.
  it('RNF-10 / CA-8 (W3C ARIA22): a região role="status" continua na página depois de carregar, vazia, e o mesmo nó recebe "Carregando..." ao trocar o filtro', async () => {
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

    const regiao = await screen.findByRole('status');
    expect(regiao).toHaveTextContent('Carregando...');

    await act(async () => responder(pagina([TRAVESSIA])));
    await screen.findAllByText('Coletivo Travessia');

    expect(regiao).toBeInTheDocument();
    expect(regiao.textContent.trim()).toBe('');
    expect(screen.getByRole('status')).toBe(regiao);

    await user.selectOptions(filtro(), 'Rejeitada');

    await waitFor(() => expect(regiao).toHaveTextContent('Carregando...'));
    expect(screen.getByText('Carregando...').closest('[role="status"]')).toBe(regiao);
  });

  it('RNF-10 / CA-13, RF-08 / CA-3: digitar "abc" no motivo, apagar tudo e sair do campo mostra "Informe o motivo da rejeição."', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    await user.click(primeiro(screen.getAllByRole('button', { name: 'Rejeitar' })));
    const campoMotivo = primeiro(await screen.findAllByLabelText(/^Motivo da rejeição/));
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
  it('RNF-10 / CA-4, CA-13, CA-14, RF-08 / CA-3: com o foco no motivo "curto", um só clique em "Enviar rejeição" tenta o envio: o foco volta ao campo e o título ganha "Erro: "', async () => {
    organizacaoService.listar.mockResolvedValue(pagina([TRAVESSIA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Coletivo Travessia');
    await user.click(primeiro(screen.getAllByRole('button', { name: 'Rejeitar' })));
    const campoMotivo = primeiro(await screen.findAllByLabelText(/^Motivo da rejeição/));
    await user.type(campoMotivo, 'curto');
    expect(campoMotivo).toHaveFocus();
    expect(document.title).toBe('Organizações · Tsugira');

    await user.click(primeiro(screen.getAllByRole('button', { name: 'Enviar rejeição' })));

    await waitFor(() => expect(document.title).toBe('Erro: Organizações · Tsugira'));
    await waitFor(() => expect(campoMotivo).toHaveFocus());
    expect(campoMotivo).toHaveAccessibleDescription(/Erro:/);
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
