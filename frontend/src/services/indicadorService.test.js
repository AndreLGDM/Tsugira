const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './indicadorService';

const indicadorService = modulo.default ?? modulo;

beforeEach(() => vi.resetAllMocks());

describe('indicadorService', () => {
  it('UC-12: consultar() faz get("/api/indicadores") e devolve as contagens', async () => {
    const indicadores = { porCategoria: [{ nome: 'Inclusão digital', total: 1 }], porPublicoPrioritario: [{ nome: 'GERAL', total: 1 }] };
    apiClient.get.mockResolvedValue(indicadores);

    await expect(indicadorService.consultar()).resolves.toEqual(indicadores);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/indicadores');
  });

  it('UC-12: consultar repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('Não foi possível conectar.'), { status: 0 });
    apiClient.get.mockRejectedValue(erro);

    await expect(indicadorService.consultar()).rejects.toBe(erro);
  });
});
