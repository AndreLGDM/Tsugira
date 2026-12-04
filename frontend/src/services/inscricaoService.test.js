const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './inscricaoService';

const inscricaoService = modulo.default ?? modulo;

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient (UC-19 a UC-24, endpoints 26 a 31)
// dados fictícios
const INSCRICAO = {
  id: 21,
  oportunidadeId: 3,
  oportunidadeTitulo: 'Curso gratuito de informática básica',
  organizacaoNome: 'Coletivo Travessia',
  mensagem: 'Tenho interesse no turno da manhã.',
  status: 'PENDENTE',
  criadoEm: '2026-12-02T10:00:00',
  oportunidadeDisponivel: true,
  oportunidadeInicio: '2027-01-10T09:00:00',
  oportunidadeLocal: 'Rua da Aurora, 100 — Boa Vista',
  oportunidadeModalidade: 'PRESENCIAL',
  oportunidadeEditadaEm: null,
};
const INSCRITO = { id: 21, nome: 'Maria Souza', email: 'maria@exemplo.com', mensagem: INSCRICAO.mensagem, status: 'ACEITA', criadoEm: INSCRICAO.criadoEm };
const pagina = (conteudo) => ({ conteudo, pagina: 0, tamanho: 20, totalElementos: conteudo.length, totalPaginas: conteudo.length ? 1 : 0 });

beforeEach(() => vi.resetAllMocks());

describe('inscricaoService', () => {
  it('UC-21, RF-19 / CA-1: criar(dados) faz post("/api/inscricoes", dados)', async () => {
    const dados = { oportunidadeId: 3, mensagem: 'Tenho interesse no turno da manhã.' };
    apiClient.post.mockResolvedValue(INSCRICAO);

    await expect(inscricaoService.criar(dados)).resolves.toEqual(INSCRICAO);

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/inscricoes', dados]);
  });

  it('UC-22, RF-20 / CA-1: listarMinhas(parametros) faz get("/api/inscricoes/minhas", parametros) e devolve a página', async () => {
    const parametros = { page: 1 };
    apiClient.get.mockResolvedValue(pagina([INSCRICAO]));

    await expect(inscricaoService.listarMinhas(parametros)).resolves.toEqual(pagina([INSCRICAO]));

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/inscricoes/minhas', parametros]);
  });

  it('UC-11, RF-16 / CA-3: listarMinhas({ oportunidadeId }) leva o filtro da conferência do detalhe', async () => {
    apiClient.get.mockResolvedValue(pagina([]));

    await inscricaoService.listarMinhas({ oportunidadeId: 3 });

    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/inscricoes/minhas', { oportunidadeId: 3 }]);
  });

  it('UC-23, RF-21 / CA-1: atualizarMensagem(id, dados) faz put("/api/inscricoes/{id}", dados)', async () => {
    const dados = { mensagem: 'Posso participar à tarde.' };
    apiClient.put.mockResolvedValue({ ...INSCRICAO, ...dados });

    await expect(inscricaoService.atualizarMensagem(21, dados)).resolves.toEqual({ ...INSCRICAO, ...dados });

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/inscricoes/21', dados]);
  });

  it('UC-24, RF-22 / CA-1: cancelar(id) faz delete("/api/inscricoes/{id}")', async () => {
    apiClient.delete.mockResolvedValue(undefined);

    await expect(inscricaoService.cancelar(21)).resolves.toBeUndefined();

    expect(apiClient.delete).toHaveBeenCalledOnce();
    expect(apiClient.delete.mock.calls[0][0]).toBe('/api/inscricoes/21');
  });

  it('UC-19, RF-23 / CA-6: listarPorOportunidade(parametros) faz get("/api/inscricoes", parametros) e devolve vagas, vagasPreenchidas e inscricoes', async () => {
    const parametros = { oportunidadeId: 3, page: 0 };
    const resposta = { vagas: 30, vagasPreenchidas: 2, inscricoes: pagina([INSCRITO]) };
    apiClient.get.mockResolvedValue(resposta);

    await expect(inscricaoService.listarPorOportunidade(parametros)).resolves.toEqual(resposta);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/inscricoes', parametros]);
  });

  it('UC-20, RF-24 / CA-1: alterarStatus(id, dados) faz put("/api/inscricoes/{id}/status", dados)', async () => {
    const dados = { status: 'ACEITA' };
    apiClient.put.mockResolvedValue(INSCRITO);

    await expect(inscricaoService.alterarStatus(21, dados)).resolves.toEqual(INSCRITO);

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/inscricoes/21/status', dados]);
  });

  it.each([
    ['criar', 'post', () => inscricaoService.criar({ oportunidadeId: 3 }), 409],
    ['listarMinhas', 'get', () => inscricaoService.listarMinhas({ page: 0 }), 500],
    ['atualizarMensagem', 'put', () => inscricaoService.atualizarMensagem(21, { mensagem: 'x' }), 409],
    ['cancelar', 'delete', () => inscricaoService.cancelar(21), 404],
    ['listarPorOportunidade', 'get', () => inscricaoService.listarPorOportunidade({ oportunidadeId: 3 }), 403],
    ['alterarStatus', 'put', () => inscricaoService.alterarStatus(21, { status: 'ACEITA' }), 409],
  ])('RF-19 / CA-2, RF-22 / CA-5, RF-23 / CA-2, RF-24 / CA-3: %s repassa o erro do apiClient', async (_funcao, verbo, chamar, status) => {
    const erro = Object.assign(new Error('Recusado.'), { status });
    apiClient[verbo].mockRejectedValue(erro);

    await expect(chamar()).rejects.toBe(erro);
  });
});
