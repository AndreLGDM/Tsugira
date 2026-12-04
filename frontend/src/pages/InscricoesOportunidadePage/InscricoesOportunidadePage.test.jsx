import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

const inscricaoService = vi.hoisted(() => ({
  criar: vi.fn(),
  listarMinhas: vi.fn(),
  atualizarMensagem: vi.fn(),
  cancelar: vi.fn(),
  listarPorOportunidade: vi.fn(),
  alterarStatus: vi.fn(),
}));
vi.mock('../../services/inscricaoService', () => ({ default: inscricaoService, ...inscricaoService }));
const sessao = vi.hoisted(() => ({
  usuario: { id: 5, nome: 'Carla Mendes', email: 'carla@exemplo.com', dataNascimento: '1985-03-12', perfil: 'ORGANIZACAO' },
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import InscricoesOportunidadePage from './InscricoesOportunidadePage';

// textos de docs/02-requisitos.md (RF-23, RF-24, revistos pelos cenários da fatia 5), RS-30 e UC-19 e UC-20, "Na tela"
const VAZIA = 'Ainda não há inscrições nesta oportunidade.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const AVISO_DADOS = 'Nome, e-mail e mensagem são informados por quem se inscreve. O Tsugira não confirma o e-mail e nunca pede sua senha.';
const VAGAS = (preenchidas, total) => `${preenchidas} de ${total} vagas preenchidas`;
const TITULO_RECUSAR = (nome) => `Recusar a inscrição de "${nome}"?`;
// o 409 de vagas: a API responde SEM_VAGAS_API; a tela mostra o que fazer (lote do /gate, item 6)
const SEM_VAGAS_API = 'Todas as vagas desta oportunidade já foram preenchidas.';
const SEM_VAGAS =
  'Todas as vagas desta oportunidade já foram preenchidas. Para aceitar esta pessoa, recuse uma inscrição aceita ou aumente as vagas em Editar.';
const NAO_ENCONTRADA = 'Inscrição não encontrada.';
const SEM_PERMISSAO = 'Você não tem permissão para ver as inscrições desta oportunidade.';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ');
const segue = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// dados fictícios: InscritoResponse e InscricoesOportunidadeResponse (classes.md)
const inscrito = (id, nome, extra = {}) => ({
  id,
  nome,
  email: `${nome.split(' ')[0].toLowerCase()}@exemplo.com`,
  mensagem: 'Tenho interesse no turno da manhã.',
  status: 'PENDENTE',
  criadoEm: '2026-11-28T10:00:00',
  ...extra,
});
const MARIA = inscrito(21, 'Maria Souza');
const JOAO = inscrito(22, 'João Lima', { criadoEm: '2026-11-29T11:00:00', mensagem: 'Posso participar à tarde.' });
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});
const resposta = (conteudo, { vagas = 30, vagasPreenchidas = 2, ...opcoes } = {}) => ({ vagas, vagasPreenchidas, inscricoes: pagina(conteudo, opcoes) });

// a linha de cada pessoa: o item da lista que tem o nome
const linha = (nome) => screen.getByText(nome).closest('li, tr, article');
const aceitar = (nome) => screen.getByRole('button', { name: `Aceitar inscrição de ${nome}` });
const recusar = (nome) => screen.getByRole('button', { name: `Recusar inscrição de ${nome}` });
const focoDentro = (elemento) => elemento === document.activeElement || elemento.contains(document.activeElement);
const endereco = () => new URLSearchParams(roteador.state.location.search);
const paginaPedida = (chamada) => chamada?.[0]?.page ?? 0;
const focoNoTituloDaLista = () => {
  const ativo = document.activeElement;
  return Boolean(ativo && ativo.matches('h1, h2, h3, h4, h5, h6, [role="heading"]') && ativo.getAttribute('tabindex') === '-1');
};

let roteador;
function renderizar(entrada = '/minhas-oportunidades/3/inscricoes') {
  roteador = createMemoryRouter([{ path: '/minhas-oportunidades/:id/inscricoes', element: <InscricoesOportunidadePage /> }], { initialEntries: [entrada] });
  return render(<RouterProvider router={roteador} />);
}

async function aberta(dados = resposta([MARIA, JOAO]), entrada) {
  inscricaoService.listarPorOportunidade.mockResolvedValue(dados);
  renderizar(entrada);
  if (dados.inscricoes.conteudo.length) await screen.findByText(dados.inscricoes.conteudo[0].nome);
  else await screen.findByText(VAZIA);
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

describe('InscricoesOportunidadePage, estados da lista (UC-19; RF-23 / CA-3; RNF-10 / CA-8)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    inscricaoService.listarPorOportunidade.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RF-23 / CA-3, CA-6: sem inscrições, mostra "Ainda não há inscrições nesta oportunidade." e as vagas da resposta', async () => {
    await aberta(resposta([], { vagasPreenchidas: 0 }));

    expect(screen.getByText(VAZIA)).toBeInTheDocument();
    expect(screen.getByText(contem(VAGAS(0, 30)))).toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra a lista', async () => {
    inscricaoService.listarPorOportunidade.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(resposta([MARIA]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText(MARIA.nome)).toBeInTheDocument();
    expect(inscricaoService.listarPorOportunidade).toHaveBeenCalledTimes(2);
  });

  it('RF-23 / CA-4, CA-8: com o 403, a tela mostra a mensagem da API, sem lista', async () => {
    inscricaoService.listarPorOportunidade.mockRejectedValue(erroApi(403, SEM_PERMISSAO));
    renderizar();

    expect(await screen.findByText(SEM_PERMISSAO)).toBeInTheDocument();
    expect(screen.queryByText(MARIA.nome)).not.toBeInTheDocument();
    expect(screen.queryByText(/vagas preenchidas/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Aceitar inscrição/ })).not.toBeInTheDocument();
  });
});

describe('InscricoesOportunidadePage, lista e topo (UC-19; RF-23)', () => {
  it('RF-23 / CA-1, RNF-10 / CA-5, CA-6: pede listarPorOportunidade com o id da rota e a página 0 e mostra nome, e-mail, mensagem, data e status', async () => {
    await aberta();

    const parametros = inscricaoService.listarPorOportunidade.mock.calls[0][0];
    expect(String(parametros.oportunidadeId)).toBe('3');
    expect(paginaPedida(inscricaoService.listarPorOportunidade.mock.calls[0])).toBe(0);
    expect(parametros.size).toBeUndefined();
    const maria = linha(MARIA.nome);
    expect(within(maria).getByText(MARIA.email)).toBeInTheDocument();
    expect(within(maria).getByText(MARIA.mensagem)).toBeInTheDocument();
    expect(textoDe(maria)).toContain('28/11/2026');
    expect(textoDe(maria)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(within(maria).getByText('Pendente')).toBeInTheDocument();
  });

  it('RF-23 / CA-6, RS-30: mostra "2 de 30 vagas preenchidas" e o aviso fixo sobre quem informa os dados, no topo da lista', async () => {
    await aberta();

    const vagas = screen.getByText(contem(VAGAS(2, 30)));
    const aviso = screen.getByText(AVISO_DADOS);
    expect(segue(vagas, linha(MARIA.nome))).toBe(true);
    expect(segue(aviso, linha(MARIA.nome))).toBe(true);
  });

  it('RS-20: nome e mensagem com marcação HTML aparecem como texto', async () => {
    await aberta(resposta([inscrito(30, '<b>Ana</b>', { mensagem: '<img src=x onerror=alert(1)>' })]));

    expect(screen.getByText('<b>Ana</b>')).toBeInTheDocument();
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
    expect(document.querySelector('img[src="x"]')).toBeNull();
  });
});

describe('InscricoesOportunidadePage, aceitar e recusar (UC-20; RF-24, RF-23 / CA-6, CA-7)', () => {
  it('RF-24 / CA-9: Aceitar envia ACEITA sem janela', async () => {
    inscricaoService.alterarStatus.mockResolvedValue({ ...MARIA, status: 'ACEITA' });
    const user = userEvent.setup();
    await aberta();

    await user.click(aceitar(MARIA.nome));

    await waitFor(() => expect(inscricaoService.alterarStatus).toHaveBeenCalledOnce());
    expect(inscricaoService.alterarStatus.mock.calls[0]).toEqual([21, { status: 'ACEITA' }]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RF-23 / CA-6: depois de aceitar, pede a lista de novo na mesma página e passa a "3 de 30 vagas preenchidas"', async () => {
    inscricaoService.listarPorOportunidade
      .mockResolvedValueOnce(resposta([MARIA, JOAO], { vagasPreenchidas: 2 }))
      .mockResolvedValue(resposta([{ ...MARIA, status: 'ACEITA' }, JOAO], { vagasPreenchidas: 3 }));
    inscricaoService.alterarStatus.mockResolvedValue({ ...MARIA, status: 'ACEITA' });
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(contem(VAGAS(2, 30)));

    await user.click(aceitar(MARIA.nome));

    expect(await screen.findByText(contem(VAGAS(3, 30)))).toBeInTheDocument();
    expect(inscricaoService.listarPorOportunidade).toHaveBeenCalledTimes(2);
    const segunda = inscricaoService.listarPorOportunidade.mock.calls[1][0];
    expect(String(segunda.oportunidadeId)).toBe('3');
    expect(paginaPedida(inscricaoService.listarPorOportunidade.mock.calls[1])).toBe(0);
    expect(screen.queryByText(contem(VAGAS(2, 30)))).not.toBeInTheDocument();
  });

  it('RF-23 / CA-7: aceitar ou recusar não muda a ordem das linhas', async () => {
    inscricaoService.listarPorOportunidade
      .mockResolvedValueOnce(resposta([MARIA, JOAO]))
      .mockResolvedValue(resposta([MARIA, { ...JOAO, status: 'ACEITA' }], { vagasPreenchidas: 3 }));
    inscricaoService.alterarStatus.mockResolvedValue({ ...JOAO, status: 'ACEITA' });
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(JOAO.nome);

    await user.click(aceitar(JOAO.nome));

    await waitFor(() => expect(within(linha(JOAO.nome)).getByText('Aceita')).toBeInTheDocument());
    expect(segue(linha(MARIA.nome), linha(JOAO.nome))).toBe(true);
  });

  it('RF-24 / CA-9: Recusar abre a janela com o nome da pessoa e o foco em "Cancelar", e só a confirmação envia RECUSADA', async () => {
    inscricaoService.alterarStatus.mockResolvedValue({ ...MARIA, status: 'RECUSADA' });
    const user = userEvent.setup();
    await aberta();

    await user.click(recusar(MARIA.nome));
    const janela = await screen.findByRole('dialog', { name: TITULO_RECUSAR(MARIA.nome) });

    const confirmar = within(janela).getByRole('button', { name: 'Recusar inscrição' });
    expect(confirmar.className).toMatch(/danger/);
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim|Recusar)$/ })).not.toBeInTheDocument();
    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Cancelar' })).toHaveFocus());
    expect(confirmar).not.toHaveFocus();
    expect(inscricaoService.alterarStatus).not.toHaveBeenCalled();

    await user.click(confirmar);

    await waitFor(() => expect(inscricaoService.alterarStatus).toHaveBeenCalledOnce());
    expect(inscricaoService.alterarStatus.mock.calls[0]).toEqual([21, { status: 'RECUSADA' }]);
  });

  it('RF-24 / CA-9: Cancelar e Esc fecham a janela sem chamar a API', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.click(recusar(MARIA.nome));
    let janela = await screen.findByRole('dialog', { name: TITULO_RECUSAR(MARIA.nome) });
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(recusar(MARIA.nome));
    janela = await screen.findByRole('dialog', { name: TITULO_RECUSAR(MARIA.nome) });
    expect(janela).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(inscricaoService.alterarStatus).not.toHaveBeenCalled();
    expect(within(linha(MARIA.nome)).getByText('Pendente')).toBeInTheDocument();
  });

  it('RF-24 / CA-10: os botões têm o nome da pessoa ("Aceitar inscrição de Maria Souza") e só os da linha em andamento ficam bloqueados', async () => {
    const envio = pendente();
    inscricaoService.alterarStatus.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await aberta();

    expect(aceitar(MARIA.nome)).toBeInTheDocument();
    expect(recusar(MARIA.nome)).toBeInTheDocument();
    expect(aceitar(JOAO.nome)).toBeInTheDocument();
    expect(recusar(JOAO.nome)).toBeInTheDocument();

    await user.click(aceitar(MARIA.nome));
    await user.click(aceitar(MARIA.nome));

    expect(aceitar(MARIA.nome)).toBeDisabled();
    expect(recusar(MARIA.nome)).toBeDisabled();
    expect(aceitar(JOAO.nome)).toBeEnabled();
    expect(recusar(JOAO.nome)).toBeEnabled();
    expect(inscricaoService.alterarStatus).toHaveBeenCalledOnce();

    inscricaoService.listarPorOportunidade.mockResolvedValue(resposta([{ ...MARIA, status: 'ACEITA' }, JOAO], { vagasPreenchidas: 3 }));
    await act(async () => envio.resolver({ ...MARIA, status: 'ACEITA' }));

    await waitFor(() => {
      const anuncio = within(linha(MARIA.nome))
        .queryAllByText('Aceita')
        .find((elemento) => elemento.closest('[aria-live="polite"]'));
      expect(anuncio).toBeTruthy();
    });
    await waitFor(() => expect(focoDentro(linha(MARIA.nome))).toBe(true));
  });

  it.each([
    ['409', 409, SEM_VAGAS_API, SEM_VAGAS],
    ['404', 404, NAO_ENCONTRADA, NAO_ENCONTRADA],
  ])('RF-24 / CA-3, CA-8: o %s aparece junto da linha, que continua com o status que tinha, sem pedir a lista de novo', async (_caso, status, daApi, mensagem) => {
    inscricaoService.alterarStatus.mockRejectedValue(erroApi(status, daApi));
    const user = userEvent.setup();
    await aberta();

    await user.click(aceitar(JOAO.nome));

    const erro = await screen.findByText(mensagem);
    const joao = linha(JOAO.nome);
    expect(joao.contains(erro) || (segue(joao, erro) && !segue(erro, joao))).toBe(true);
    expect(linha(MARIA.nome).contains(erro)).toBe(false);
    expect(within(joao).getByText('Pendente')).toBeInTheDocument();
    expect(inscricaoService.listarPorOportunidade).toHaveBeenCalledOnce();
  });
});

describe('InscricoesOportunidadePage, paginação (RNF-10 / CA-12)', () => {
  const VINTE_E_UMA = Array.from({ length: 21 }, (_, i) => inscrito(100 + i, `Pessoa ${i + 1}`));
  const paginada = async ({ page = 0 } = {}) =>
    resposta(VINTE_E_UMA.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 21 });

  it('RNF-10 / CA-12: o título da lista anuncia "Página 2 de 2" e recebe o foco depois de trocar de página', async () => {
    inscricaoService.listarPorOportunidade.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Pessoa 21')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    const ultima = inscricaoService.listarPorOportunidade.mock.calls.at(-1);
    expect(paginaPedida(ultima)).toBe(1);
    expect(String(ultima[0].oportunidadeId)).toBe('3');
    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
    expect(textoDe(document.activeElement)).toContain('Página 2 de 2');
    expect(screen.getByRole('navigation', { name: 'Paginação' })).not.toContainElement(document.activeElement);
    expect(segue(document.activeElement, linha('Pessoa 21'))).toBe(true);
  });

  it('RNF-10 / CA-12, RF-24 / CA-1: enquanto o aceite está em andamento, a paginação fica desativada e, depois dele, o foco vai à linha', async () => {
    inscricaoService.listarPorOportunidade.mockImplementation(paginada);
    const aceite = pendente();
    inscricaoService.alterarStatus.mockReturnValue(aceite.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Pessoa 1');
    const navegacao = screen.getByRole('navigation', { name: 'Paginação' });

    await user.click(aceitar('Pessoa 1'));

    expect(within(navegacao).getByRole('button', { name: 'Próxima' })).toBeDisabled();
    await act(async () => aceite.resolver({}));
    await waitFor(() => expect(within(navegacao).getByRole('button', { name: 'Próxima' })).toBeEnabled());
    expect(endereco().get('pagina')).toBeNull();
    expect(focoDentro(linha('Pessoa 1'))).toBe(true);
  });

  it('RNF-10 / CA-12: o endereço com pagina=2 abre a página 2', async () => {
    inscricaoService.listarPorOportunidade.mockImplementation(paginada);
    renderizar('/minhas-oportunidades/3/inscricoes?pagina=2');

    expect(await screen.findByText('Pessoa 21')).toBeInTheDocument();
    expect(paginaPedida(inscricaoService.listarPorOportunidade.mock.calls[0])).toBe(1);
  });
});

describe('InscricoesOportunidadePage, lote de correções do /gate da fatia 5', () => {
  it('RS-17, RF-23 / CA-8: com o id "abc" na rota, não chama a API nem mostra "Carregando...": só "Oportunidade não encontrada."', async () => {
    inscricaoService.listarPorOportunidade.mockReturnValue(new Promise(() => {}));
    renderizar('/minhas-oportunidades/abc/inscricoes');

    expect(await screen.findByText('Oportunidade não encontrada.')).toBeInTheDocument();
    expect(screen.queryByText('Carregando...')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Paginação' })).not.toBeInTheDocument();
    expect(inscricaoService.listarPorOportunidade).not.toHaveBeenCalled();
  });

  it('RS-17, RF-23 / CA-8: indo de uma oportunidade com inscritos para o id "abc", os dados antigos saem da tela', async () => {
    await aberta();

    await act(() => roteador.navigate('/minhas-oportunidades/abc/inscricoes'));

    expect(await screen.findByText('Oportunidade não encontrada.')).toBeInTheDocument();
    expect(screen.queryByText(MARIA.nome)).not.toBeInTheDocument();
    expect(screen.queryByText(/vagas preenchidas/)).not.toBeInTheDocument();
    expect(screen.queryByText(AVISO_DADOS)).not.toBeInTheDocument();
    expect(inscricaoService.listarPorOportunidade).toHaveBeenCalledOnce();
  });

  it.each([
    ['409 de vagas', () => erroApi(409, SEM_VAGAS_API), SEM_VAGAS],
    ['falha de rede', () => erroApi(0, MSG_REDE), MSG_REDE],
  ])('RF-24 / CA-3, RNF-10 / CA-4: depois do %s em "Aceitar", o foco vai ao aviso da linha', async (_caso, erro, texto) => {
    inscricaoService.alterarStatus.mockRejectedValue(erro());
    const user = userEvent.setup();
    await aberta();

    await user.click(aceitar(JOAO.nome));

    const aviso = await screen.findByText(texto);
    expect(linha(JOAO.nome).contains(aviso)).toBe(true);
    await waitFor(() => expect(focoDentro(aviso.closest('[role="alert"]') ?? aviso)).toBe(true));
  });

  it('RNF-10 / CA-14: sem o título no estado da navegação, a aba mostra "Inscrições da oportunidade · Tsugira", nunca vazia', async () => {
    await aberta();

    await waitFor(() => expect(document.title).toBe('Inscrições da oportunidade · Tsugira'));
  });

  it('RNF-10 / CA-14: com o título no estado da navegação, a aba mostra "Inscrições em "<título>" · Tsugira"', async () => {
    await aberta(resposta([MARIA, JOAO]), { pathname: '/minhas-oportunidades/3/inscricoes', state: { titulo: 'Curso gratuito de informática básica' } });

    await waitFor(() => expect(document.title).toBe('Inscrições em "Curso gratuito de informática básica" · Tsugira'));
  });

  it('RNF-10 / CA-12: trocar de página mantém o h1 "Inscrições em "<título>"" (o estado da navegação é preservado)', async () => {
    const VINTE_E_UMA = Array.from({ length: 21 }, (_, i) => inscrito(100 + i, `Pessoa ${i + 1}`));
    inscricaoService.listarPorOportunidade.mockImplementation(async ({ page = 0 } = {}) =>
      resposta(VINTE_E_UMA.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 21 }),
    );
    const user = userEvent.setup();
    renderizar({ pathname: '/minhas-oportunidades/3/inscricoes', state: { titulo: 'Curso gratuito de informática básica' } });
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Pessoa 21')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Inscrições em "Curso gratuito de informática básica"');
  });

  it('NBR 17225, RNF-02: o nome de cada inscrito é um h3 sob o h2 do título da lista', async () => {
    await aberta();

    const h2 = screen.getByRole('heading', { level: 2, name: 'Inscritos' });
    const h3 = screen.getByRole('heading', { level: 3, name: MARIA.nome });
    expect(segue(h2, h3)).toBe(true);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });
});

describe('InscricoesOportunidadePage, recarga que falha depois de aceitar ou recusar (RNF-10 / CA-4; refatoração do /gate)', () => {
  it('RNF-10 / CA-4: se a lista não volta depois de "Aceitar", o foco vai a "Tentar de novo"', async () => {
    inscricaoService.alterarStatus.mockResolvedValue({ ...MARIA, status: 'ACEITA' });
    const user = userEvent.setup();
    await aberta();
    inscricaoService.listarPorOportunidade.mockRejectedValue(erroApi(0, MSG_REDE));

    await user.click(aceitar(MARIA.nome));

    const tentar = await screen.findByRole('button', { name: 'Tentar de novo' });
    await waitFor(() => expect(tentar).toHaveFocus());
  });

  it('RNF-10 / CA-4: se a lista não volta depois de "Recusar", a janela fecha e o foco vai a "Tentar de novo"', async () => {
    inscricaoService.alterarStatus.mockResolvedValue({ ...MARIA, status: 'RECUSADA' });
    const user = userEvent.setup();
    await aberta();
    inscricaoService.listarPorOportunidade.mockRejectedValue(erroApi(0, MSG_REDE));

    await user.click(recusar(MARIA.nome));
    await user.click(within(await screen.findByRole('dialog', { name: TITULO_RECUSAR(MARIA.nome) })).getByRole('button', { name: 'Recusar inscrição' }));

    const tentar = await screen.findByRole('button', { name: 'Tentar de novo' });
    await waitFor(() => expect(tentar).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
