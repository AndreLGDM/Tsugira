import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

const organizacaoService = vi.hoisted(() => ({ listarDecisoes: vi.fn() }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));

import HistoricoOrganizacaoPage from './HistoricoOrganizacaoPage';

// UC-43: a tela do histórico de decisões, só leitura, para o ADMIN (rota /admin/organizacoes/:id/historico)
const TITULO = 'Histórico de decisões';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const VAZIA = 'Nenhuma decisão registrada ainda.';
const NAO_ENCONTRADA = 'Organização não encontrada.';
const OBSERVACAO = 'Site e telefone conferidos com a coordenadora.';
const MOTIVO = 'Atuação fora do escopo da plataforma.';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();

// DecisaoResponse (classes.md): sem id do registro nem dado de quem decidiu além do nome; com a cópia dos dados analisados
const APROVACAO = {
  decisao: 'APROVADA',
  decididoEm: '2026-12-01T10:30:00',
  autorNome: 'Carla Mendes',
  conferencias: ['CONTATO', 'SITE_OU_REDE_SOCIAL'],
  observacao: OBSERVACAO,
  motivo: null,
  nome: 'Coletivo Travessia',
  descricao: 'Oficinas gratuitas de documentação e renda para adultos.',
  cidade: 'Recife',
  uf: 'PE',
  link: 'https://www.coletivotravessia.org',
};
const REJEICAO = {
  decisao: 'REJEITADA',
  decididoEm: '2026-11-25T14:15:00',
  autorNome: 'Bruno Lima',
  conferencias: [],
  observacao: null,
  motivo: MOTIVO,
  nome: 'Coletivo Travessia',
  descricao: 'Oficinas de costura.',
  cidade: 'Olinda',
  uf: 'PE',
  link: null,
};
// registro gravado antes da cópia (CN-2): os cinco campos nulos
const SEM_COPIA = {
  decisao: 'APROVADA',
  decididoEm: '2026-11-20T09:00:00',
  autorNome: 'Carla Mendes',
  conferencias: [],
  observacao: null,
  motivo: null,
  nome: null,
  descricao: null,
  cidade: null,
  uf: null,
  link: null,
};

let roteador;
function renderizar({ id = '7', state, search = '' } = {}) {
  roteador = createMemoryRouter(
    [
      { path: '/admin/organizacoes/:id/historico', element: <HistoricoOrganizacaoPage /> },
      { path: '/admin/organizacoes', element: <h1>Lista de organizações</h1> },
    ],
    { initialEntries: [{ pathname: `/admin/organizacoes/${id}/historico`, search, state }] },
  );
  return render(<RouterProvider router={roteador} />);
}

const decisoes = async () => {
  await screen.findAllByRole('listitem');
  const lista = document.querySelector('ol');
  expect(lista, 'as decisões ficam numa lista ordenada (<ol>)').not.toBeNull();
  return [...lista.children].filter((filho) => filho.tagName === 'LI');
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe('HistoricoOrganizacaoPage', () => {
  it('RF-08 / CA-17: mostra as decisões numa lista ordenada, cada uma com o título, as conferências em lista e a observação, ou o motivo, na ordem da resposta', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([APROVACAO, REJEICAO]);
    renderizar();

    const [primeira, segunda] = await decisoes();

    expect(organizacaoService.listarDecisoes).toHaveBeenCalledOnce();
    expect(String(organizacaoService.listarDecisoes.mock.calls[0][0])).toBe('7');
    // na ordem da resposta, cada item com o seu título
    expect(within(primeira).getByRole('heading', { name: 'Aprovada em 01/12/2026 às 10:30, por Carla Mendes' })).toBeInTheDocument();
    expect(within(segunda).getByRole('heading', { name: 'Rejeitada em 25/11/2026 às 14:15, por Bruno Lima' })).toBeInTheDocument();
    // as conferências numa <ul>, com os textos de CONFERENCIA_APROVACAO, na ordem desse objeto
    const conferencias = primeira.querySelector('ul');
    expect(conferencias).not.toBeNull();
    expect(within(conferencias).getAllByRole('listitem').map(textoDe)).toEqual(['Site ou rede social conferido', 'Contato confirmado']);
    expect(textoDe(primeira)).toContain(OBSERVACAO);
    expect(textoDe(primeira)).not.toContain('SITE_OU_REDE_SOCIAL');
    // na rejeição, o motivo, sem conferências
    expect(textoDe(segunda)).toContain(MOTIVO);
    expect(textoDe(segunda)).not.toContain('Contato confirmado');
    expect(screen.queryByText(/APROVADA|REJEITADA/)).not.toBeInTheDocument();
  });

  it('RF-08 / CA-17: sem decisões, mostra Nenhuma decisão registrada ainda.', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([]);
    renderizar();

    expect(await screen.findByText(VAZIA)).toBeInTheDocument();
    expect(document.querySelector('ol')).toBeNull();
    expect(screen.getByRole('link', { name: 'Voltar para Organizações' })).toBeInTheDocument();
  });

  it('RF-08 / CA-17: mostra Carregando... e, no erro, Tentar de novo refaz a chamada', async () => {
    let falhar;
    organizacaoService.listarDecisoes
      .mockReturnValueOnce(
        new Promise((_resolver, rejeitar) => {
          falhar = rejeitar;
        }),
      )
      .mockResolvedValueOnce([REJEICAO]);
    const user = userEvent.setup();
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();

    // erro de rede, 5xx ou 20 s sem resposta (status 0): a mesma mensagem
    await act(async () => falhar(erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.')));

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { name: 'Rejeitada em 25/11/2026 às 14:15, por Bruno Lima' })).toBeInTheDocument();
    expect(organizacaoService.listarDecisoes).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it.each([
    ['404', '7', erroApi(404, NAO_ENCONTRADA)],
    ['400 do id que não é número', 'abc', erroApi(400, 'Requisição inválida.')],
  ])('RF-08 / CA-17: organização que não existe mostra Organização não encontrada. (%s)', async (_caso, id, erro) => {
    organizacaoService.listarDecisoes.mockRejectedValue(erro);
    renderizar({ id });

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(NAO_ENCONTRADA);
    expect(screen.getByRole('link', { name: 'Voltar para Organizações' })).toHaveAttribute('href', '/admin/organizacoes');
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RF-08 / CA-17: mostra o nome da organização que vem no estado da navegação, e só o título sem ele', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([APROVACAO]);
    const { unmount } = renderizar({ state: { nome: 'Coletivo Travessia' } });

    const titulo = screen.getByRole('heading', { level: 1, name: TITULO });
    await decisoes();
    const nome = screen.getAllByText('Coletivo Travessia').find((el) => !el.closest('li'));
    expect(nome, 'o nome do estado aparece fora das decisões, abaixo do título').toBeDefined();
    expect(titulo.compareDocumentPosition(nome) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await waitFor(() => expect(document.title).toBe('Histórico de decisões · Tsugira'));
    // o nome não vai para o endereço (RS-33)
    expect(roteador.state.location.search).toBe('');
    unmount();

    // aberta pelo endereço, sem state.nome: só o título, sem chamada para buscar o nome
    organizacaoService.listarDecisoes.mockClear();
    renderizar();
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    await decisoes();
    expect(screen.getAllByText('Coletivo Travessia').every((el) => el.closest('li'))).toBe(true);
    expect(organizacaoService.listarDecisoes).toHaveBeenCalledOnce();
  });

  it('RF-08 / CA-18: a tela não tem ação de editar nem de remover', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([APROVACAO, REJEICAO]);
    renderizar({ state: { nome: 'Coletivo Travessia' } });
    await decisoes();

    // nenhum botão: a única ação é o link de volta
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByText(/Editar|Remover|Excluir|Apagar/)).not.toBeInTheDocument();
    const voltar = screen.getByRole('link', { name: 'Voltar para Organizações' });
    expect(voltar).toHaveAttribute('href', '/admin/organizacoes');

    await userEvent.setup().click(voltar);

    expect(await screen.findByRole('heading', { name: 'Lista de organizações' })).toBeInTheDocument();
  });

  it('RF-08 / CA-24: cada decisão mostra os dados analisados como texto, com o link sem ser clicável, e a decisão sem cópia não mostra o bloco', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([APROVACAO, REJEICAO, SEM_COPIA]);
    renderizar();

    const [aprovacao, rejeicao, semCopia] = await decisoes();

    expect(within(aprovacao).getByText('Dados analisados')).toBeInTheDocument();
    const texto = textoDe(aprovacao);
    expect(texto).toContain('Coletivo Travessia');
    expect(texto).toContain('Oficinas gratuitas de documentação e renda para adultos.');
    expect(texto).toContain('Recife');
    expect(texto).toContain('PE');
    expect(texto).toContain('https://www.coletivotravessia.org');
    // o link da cópia é registro, não navegação (CN-5)
    expect(within(aprovacao).queryByRole('link')).not.toBeInTheDocument();
    expect(document.querySelector('a[href="https://www.coletivotravessia.org"]')).toBeNull();

    expect(within(rejeicao).getByText('Dados analisados')).toBeInTheDocument();
    expect(textoDe(rejeicao)).toContain('Oficinas de costura.');
    expect(textoDe(rejeicao)).toContain('Olinda');
    expect(textoDe(rejeicao)).toContain('Sem link');

    expect(within(semCopia).queryByText('Dados analisados')).not.toBeInTheDocument();
    expect(within(semCopia).getByRole('heading', { name: 'Aprovada em 20/11/2026 às 09:00, por Carla Mendes' })).toBeInTheDocument();
  });

  it('RS-20: texto com marcação HTML aparece como texto', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([
      { ...APROVACAO, observacao: '<img src=x onerror="alert(1)"> Conferido por telefone.', autorNome: '<b>Carla</b> Mendes' },
      { ...REJEICAO, motivo: '<script>alert(1)</script> Fora do escopo.' },
    ]);
    renderizar({ state: { nome: '<i>Coletivo</i> Travessia' } });

    const [aprovacao, rejeicao] = await decisoes();

    expect(textoDe(aprovacao)).toContain('<img src=x onerror="alert(1)"> Conferido por telefone.');
    expect(within(aprovacao).getByRole('heading', { name: 'Aprovada em 01/12/2026 às 10:30, por <b>Carla</b> Mendes' })).toBeInTheDocument();
    expect(textoDe(rejeicao)).toContain('<script>alert(1)</script> Fora do escopo.');
    expect(screen.getByText('<i>Coletivo</i> Travessia')).toBeInTheDocument();
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(document.querySelector('b, i, script')).toBeNull();
  });
});

// Fase 6, item 1 de cenarios/fase-6.md (RF-08 / CA-25 revisto; UC-43): a frase da REJEITADA saiu da lista e vai ao topo do histórico,
// com o status que vem no estado da navegação, como o nome
describe('HistoricoOrganizacaoPage, Fase 6 (RF-08 / CA-25)', () => {
  const VOLTA_PARA_ANALISE = 'Ela volta para análise se a organização corrigir os dados.';

  it('RF-08 / CA-25: com state.status REJEITADA, mostra "Ela volta para análise se a organização corrigir os dados." logo abaixo do nome, fora das decisões', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([REJEICAO, APROVACAO]);
    renderizar({ state: { nome: 'Coletivo Travessia', status: 'REJEITADA' } });

    await decisoes();
    const frase = await screen.findByText(VOLTA_PARA_ANALISE);
    expect(frase.closest('li'), 'a frase fica no topo, fora da lista de decisões').toBeNull();
    const nome = screen.getAllByText('Coletivo Travessia').find((el) => !el.closest('li'));
    expect(nome.compareDocumentPosition(frase) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(frase.compareDocumentPosition(document.querySelector('ol')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // a rejeição continua na lista, com a data e o motivo (CA-17)
    expect(screen.getByRole('heading', { name: 'Rejeitada em 25/11/2026 às 14:15, por Bruno Lima' })).toBeInTheDocument();
    expect(screen.getByText(MOTIVO)).toBeInTheDocument();
    // o status não vai para o endereço (RS-33)
    expect(roteador.state.location.search).toBe('');
  });

  it.each([
    ['aberta pelo endereço, sem estado', undefined],
    ['com state.status PENDENTE', { nome: 'Coletivo Travessia', status: 'PENDENTE' }],
    ['com state.status APROVADA', { nome: 'Coletivo Travessia', status: 'APROVADA' }],
    ['só com state.nome', { nome: 'Coletivo Travessia' }],
  ])('RF-08 / CA-25: %s, não mostra a frase, e a rejeição continua na lista', async (_caso, state) => {
    organizacaoService.listarDecisoes.mockResolvedValue([REJEICAO]);
    renderizar({ state });

    await decisoes();
    expect(screen.getByRole('heading', { name: 'Rejeitada em 25/11/2026 às 14:15, por Bruno Lima' })).toBeInTheDocument();
    expect(screen.queryByText(VOLTA_PARA_ANALISE)).not.toBeInTheDocument();
  });

  // correção do /gate da Fase 6 (RS-15, RS-33): o status só vale vindo do estado da navegação; o endereço não o fornece
  it('RS-15, RF-08 / CA-25: aberta com ?status=REJEITADA no endereço e sem estado, não mostra a frase', async () => {
    organizacaoService.listarDecisoes.mockResolvedValue([REJEICAO]);
    renderizar({ search: '?status=REJEITADA' });

    await decisoes();
    expect(roteador.state.location.search).toBe('?status=REJEITADA');
    expect(screen.queryByText(VOLTA_PARA_ANALISE)).not.toBeInTheDocument();
  });
});
