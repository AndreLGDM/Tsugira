const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './oportunidadeService';

const oportunidadeService = modulo.default ?? modulo;

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient (UC-10, UC-11, UC-15, UC-17, UC-18)
const OPORTUNIDADE = {
  id: 3,
  titulo: 'Curso gratuito de informática básica',
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Inclusão digital',
  publicoPrioritario: 'PESSOAS_50_MAIS',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
};
const DADOS = {
  titulo: 'Curso gratuito de informática básica',
  descricao: 'Aulas de computador para quem nunca usou, com apostila e certificado gratuito.',
  categoriaId: 4,
  publicoPrioritario: 'PESSOAS_50_MAIS',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00',
  prazo: '2026-12-31',
  vagas: 30,
  link: '',
};

beforeEach(() => vi.resetAllMocks());

describe('oportunidadeService', () => {
  it('UC-10, RF-15 / CA-1: buscar(parametros) faz get("/api/oportunidades", parametros) e devolve a página', async () => {
    const parametros = { cidade: 'Recife', categoriaId: 4, publicoPrioritario: 'MULHERES', page: 1 };
    const pagina = { conteudo: [OPORTUNIDADE], pagina: 1, tamanho: 20, totalElementos: 21, totalPaginas: 2 };
    apiClient.get.mockResolvedValue(pagina);

    await expect(oportunidadeService.buscar(parametros)).resolves.toEqual(pagina);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/oportunidades', parametros]);
  });

  it('UC-10, RF-15 / CA-15: buscar(parametros) leva texto no get("/api/oportunidades", parametros)', async () => {
    const parametros = { texto: 'oficina', cidade: 'Recife', page: 0 };
    apiClient.get.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });

    await oportunidadeService.buscar(parametros);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/oportunidades', parametros]);
  });

  it('UC-10, RF-15 / CA-8: sugerirCidades(termo) faz get("/api/oportunidades/cidades", { termo })', async () => {
    apiClient.get.mockResolvedValue(['Recife']);

    await expect(oportunidadeService.sugerirCidades('rec')).resolves.toEqual(['Recife']);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/oportunidades/cidades', { termo: 'rec' }]);
  });

  it('UC-11, RF-16 / CA-1: detalhar(id) faz get("/api/oportunidades/{id}")', async () => {
    apiClient.get.mockResolvedValue({ ...OPORTUNIDADE, descricao: DADOS.descricao });

    await expect(oportunidadeService.detalhar(3)).resolves.toEqual({ ...OPORTUNIDADE, descricao: DADOS.descricao });

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/oportunidades/3');
  });

  it('UC-15, RF-11 / CA-1: criar(dados) faz post("/api/oportunidades", dados)', async () => {
    apiClient.post.mockResolvedValue(OPORTUNIDADE);

    await expect(oportunidadeService.criar(DADOS)).resolves.toEqual(OPORTUNIDADE);

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/oportunidades', DADOS]);
  });

  it('UC-17, RF-13 / CA-1: atualizar(id, dados) faz put("/api/oportunidades/{id}", dados)', async () => {
    const dados = { ...DADOS, vagas: 40, prazo: '2027-01-15' };
    apiClient.put.mockResolvedValue({ ...OPORTUNIDADE, vagas: 40, prazo: '2027-01-15' });

    await expect(oportunidadeService.atualizar(3, dados)).resolves.toEqual({ ...OPORTUNIDADE, vagas: 40, prazo: '2027-01-15' });

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/oportunidades/3', dados]);
  });

  it('UC-18, RF-18 / CA-1, RS-50: remover(id, { motivo }) do ADMIN faz post("/api/oportunidades/{id}/remocao", { motivo }), nunca delete', async () => {
    const dados = { motivo: 'Oferece atendimento de saúde, o que o edital não permite' };
    apiClient.post.mockResolvedValue(undefined);

    await expect(oportunidadeService.remover(3, dados)).resolves.toBeUndefined();

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/oportunidades/3/remocao', dados]);
    expect(apiClient.delete).not.toHaveBeenCalled();
  });

  it('UC-18, RF-14 / CA-1, RS-50: remover(id) da organização dona faz post("/api/oportunidades/{id}/remocao") sem corpo, nunca delete', async () => {
    apiClient.post.mockResolvedValue(undefined);

    await expect(oportunidadeService.remover(3)).resolves.toBeUndefined();

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0][0]).toBe('/api/oportunidades/3/remocao');
    expect(apiClient.post.mock.calls[0][1]).toBeUndefined();
    expect(apiClient.delete).not.toHaveBeenCalled();
  });

  it.each([
    ['buscar', 'get', () => oportunidadeService.buscar({ cidade: 'R' }), 400],
    ['detalhar', 'get', () => oportunidadeService.detalhar(99), 404],
    ['criar', 'post', () => oportunidadeService.criar(DADOS), 409],
    ['atualizar', 'put', () => oportunidadeService.atualizar(3, DADOS), 403],
    ['remover', 'post', () => oportunidadeService.remover(3, { motivo: 'Mudança' }), 400],
  ])('RF-11 / CA-13, RF-16 / CA-5, RF-18 / CA-3: %s repassa o erro do apiClient', async (_funcao, verbo, chamar, status) => {
    const erro = Object.assign(new Error('Recusado.'), { status });
    apiClient[verbo].mockRejectedValue(erro);

    await expect(chamar()).rejects.toBe(erro);
  });
});
