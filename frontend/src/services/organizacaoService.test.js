const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './organizacaoService';

const organizacaoService = modulo.default ?? modulo;

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient
const ORGANIZACAO = {
  id: 7,
  nome: 'Coletivo Travessia',
  descricao: 'Oficinas gratuitas de documentação e orientação.',
  cidade: 'Recife',
  uf: 'PE',
  link: 'https://exemplo.org',
  status: 'PENDENTE',
  motivoRejeicao: null,
  criadoEm: '2026-12-01T10:00:00',
};

beforeEach(() => vi.resetAllMocks());

describe('organizacaoService', () => {
  it('UC-02, RF-03 / CA-1: cadastrar(dados) faz post("/api/organizacoes", dados) e devolve a resposta', async () => {
    const dados = {
      responsavel: { nome: 'Maria Souza', email: 'maria@exemplo.com', senha: 'Tsugira#2026a', dataNascimento: '1990-05-10', aceitePrivacidade: true },
      organizacao: { nome: 'Coletivo Travessia', descricao: ORGANIZACAO.descricao, cidade: 'Recife', uf: 'PE', link: 'https://exemplo.org' },
    };
    apiClient.post.mockResolvedValue(ORGANIZACAO);

    await expect(organizacaoService.cadastrar(dados)).resolves.toEqual(ORGANIZACAO);

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/organizacoes', dados]);
  });

  it('UC-02: cadastrar repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('Este e-mail já está cadastrado.'), { status: 409 });
    apiClient.post.mockRejectedValue(erro);

    await expect(organizacaoService.cadastrar({})).rejects.toBe(erro);
  });

  it('UC-13, RF-07 / CA-1: buscarMinha() faz get("/api/organizacoes/minha"), sem id na rota (RS-11)', async () => {
    apiClient.get.mockResolvedValue(ORGANIZACAO);

    await expect(organizacaoService.buscarMinha()).resolves.toEqual(ORGANIZACAO);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/organizacoes/minha');
  });

  it('UC-14, RF-07 / CA-2: atualizarMinha(dados) faz put("/api/organizacoes/minha", dados)', async () => {
    const dados = { nome: 'Coletivo Travessia', descricao: ORGANIZACAO.descricao, cidade: 'Recife', uf: 'PE', link: '' };
    apiClient.put.mockResolvedValue(ORGANIZACAO);

    await expect(organizacaoService.atualizarMinha(dados)).resolves.toEqual(ORGANIZACAO);

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/organizacoes/minha', dados]);
  });

  it('UC-25, RF-08 / CA-1, RS-26: listar(parametros) faz get("/api/organizacoes", parametros)', async () => {
    const parametros = { status: 'PENDENTE', page: 0 };
    const pagina = { conteudo: [ORGANIZACAO], pagina: 0, tamanho: 20, totalElementos: 1, totalPaginas: 1 };
    apiClient.get.mockResolvedValue(pagina);

    await expect(organizacaoService.listar(parametros)).resolves.toEqual(pagina);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/organizacoes', parametros]);
  });

  it('UC-16, RF-12 / CA-1, RS-11: listarMinhasOportunidades(parametros) faz get("/api/organizacoes/minha/oportunidades", parametros), sem id de organização', async () => {
    const parametros = { page: 1 };
    const pagina = { conteudo: [], pagina: 1, tamanho: 20, totalElementos: 21, totalPaginas: 2 };
    apiClient.get.mockResolvedValue(pagina);

    await expect(organizacaoService.listarMinhasOportunidades(parametros)).resolves.toEqual(pagina);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0].slice(0, 2)).toEqual(['/api/organizacoes/minha/oportunidades', parametros]);
  });

  it('UC-26, RF-08 / CA-2, RS-15: aprovar envia as conferências, a observação e a versão no corpo', async () => {
    const dados = { conferencias: ['SITE_OU_REDE_SOCIAL', 'CONTATO'], observacao: 'Site e telefone conferidos com a coordenadora.', versao: 3 };
    apiClient.post.mockResolvedValue({ ...ORGANIZACAO, status: 'APROVADA' });

    await expect(organizacaoService.aprovar(7, dados)).resolves.toEqual({ ...ORGANIZACAO, status: 'APROVADA' });

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/organizacoes/7/aprovacao', dados]);
  });

  it('UC-27, RF-08 / CA-4: rejeitar(id, dados) faz post("/api/organizacoes/{id}/rejeicao", dados)', async () => {
    const dados = { motivo: 'Atuação fora do escopo da plataforma.' };
    apiClient.post.mockResolvedValue({ ...ORGANIZACAO, status: 'REJEITADA', motivoRejeicao: dados.motivo });

    await organizacaoService.rejeitar(7, dados);

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/organizacoes/7/rejeicao', dados]);
  });

  it('UC-43, RF-08 / CA-17: listarDecisoes chama GET /api/organizacoes/{id}/decisoes', async () => {
    const decisoes = [{ decisao: 'APROVADA', decididoEm: '2026-12-01T10:30:00', autorNome: 'Carla Mendes', conferencias: ['CONTATO'], observacao: 'Telefone conferido com a coordenadora.', motivo: null }];
    apiClient.get.mockResolvedValue(decisoes);

    await expect(organizacaoService.listarDecisoes(7)).resolves.toEqual(decisoes);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/organizacoes/7/decisoes');
  });

  it('UC-44, RF-08 / CA-20: consultarAnalise chama GET /api/organizacoes/{id}/analise', async () => {
    const analise = { organizacao: ORGANIZACAO, versao: 3, emailResponsavel: 'ana@exemplo.com', nomesRepetidos: [] };
    apiClient.get.mockResolvedValue(analise);

    await expect(organizacaoService.consultarAnalise(7)).resolves.toEqual(analise);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/organizacoes/7/analise');
  });
});
