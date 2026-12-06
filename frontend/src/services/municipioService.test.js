const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './municipioService';

const municipioService = modulo.default ?? modulo;

// classes.md, "O que a cidade pela lista do IBGE acrescentou": listarPorUf(uf) faz get("/municipios/" + uf + ".json") pelo apiClient;
// resolve só com uma lista não vazia de { codigo, nome } e rejeita em todo o resto. Nomes e códigos públicos do IBGE.
const PE = [
  { codigo: 2611606, nome: 'Recife' },
  { codigo: 2609600, nome: 'Olinda' },
];
const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });

beforeEach(() => vi.resetAllMocks());

describe('municipioService', () => {
  it('RS-57, RF-03 / CA-17: listarPorUf("PE") faz get("/municipios/PE.json"), fora de /api, e devolve a lista de codigo e nome', async () => {
    apiClient.get.mockResolvedValue(PE);

    await expect(municipioService.listarPorUf('PE')).resolves.toEqual(PE);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/municipios/PE.json');
  });

  it.each(['XX', '', 'pe', '../PE', '../../api/usuarios', undefined])('RS-57: a sigla %j, fora das 27 UFs, rejeita sem pedir nada', async (uf) => {
    await expect(municipioService.listarPorUf(uf)).rejects.toBeDefined();

    expect(apiClient.get).not.toHaveBeenCalled();
  });

  it.each([
    ['a falha de rede ou o prazo de 20 s', erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.')],
    ['o status 404', erroApi(404, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
    ['o 200 que traz a página do site (HTML), que o apiClient recusa', erroApi(200, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RS-57: com %s, listarPorUf rejeita', async (_caso, erro) => {
    apiClient.get.mockRejectedValue(erro);

    await expect(municipioService.listarPorUf('PE')).rejects.toBeDefined();
  });

  it.each([
    ['a lista vazia', []],
    ['a resposta sem corpo', undefined],
    ['um objeto no lugar da lista', { conteudo: PE }],
    ['uma lista de textos', ['Recife', 'Olinda']],
    ['um item sem código', [{ codigo: 2611606, nome: 'Recife' }, { nome: 'Olinda' }]],
    ['um item sem nome', [{ codigo: 2611606, nome: 'Recife' }, { codigo: 2609600 }]],
  ])('RS-57: com %s, listarPorUf rejeita e nunca resolve com lista vazia', async (_caso, corpo) => {
    apiClient.get.mockResolvedValue(corpo);

    await expect(municipioService.listarPorUf('PE')).rejects.toBeDefined();
  });

  it('RS-07: listarPorUf não grava nada no armazenamento do navegador', async () => {
    localStorage.clear();
    sessionStorage.clear();
    apiClient.get.mockResolvedValue(PE);

    await municipioService.listarPorUf('PE');

    expect(localStorage).toHaveLength(0);
    expect(sessionStorage).toHaveLength(0);
  });
});
