const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './categoriaService';

const categoriaService = modulo.default ?? modulo;

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient
const INCLUSAO = { id: 4, nome: 'Inclusão digital' };

beforeEach(() => vi.resetAllMocks());

describe('categoriaService', () => {
  it('UC-09, RF-09 / CA-4: listar() faz get("/api/categorias") e devolve a lista', async () => {
    const lista = [{ id: 5, nome: 'Empreendedorismo' }, INCLUSAO];
    apiClient.get.mockResolvedValue(lista);

    await expect(categoriaService.listar()).resolves.toEqual(lista);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/categorias');
  });

  it('UC-28, RF-09 / CA-1: criar(dados) faz post("/api/categorias", dados), com dados igual a { nome }', async () => {
    const dados = { nome: 'Educação financeira' };
    apiClient.post.mockResolvedValue({ id: 7, nome: 'Educação financeira' });

    await expect(categoriaService.criar(dados)).resolves.toEqual({ id: 7, nome: 'Educação financeira' });

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/categorias', dados]);
  });

  it('UC-29, RF-09 / CA-5, CA-11: atualizar(id, dados) faz put("/api/categorias/{id}", dados), com o nome e o motivo', async () => {
    const dados = { nome: 'Trabalho e renda', motivo: 'Nome mais claro para quem procura.' };
    apiClient.put.mockResolvedValue({ id: 6, nome: 'Trabalho e renda' });

    await expect(categoriaService.atualizar(6, dados)).resolves.toEqual({ id: 6, nome: 'Trabalho e renda' });

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/categorias/6', dados]);
  });

  it('UC-30, RF-09 / CA-6, CA-11, RS-49: remover(id, dados) faz post("/api/categorias/{id}/remocao", dados), nunca delete', async () => {
    const dados = { motivo: 'Tema já coberto por Empreendedorismo.' };
    apiClient.post.mockResolvedValue(undefined);

    await expect(categoriaService.remover(7, dados)).resolves.toBeUndefined();

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/categorias/7/remocao', dados]);
    expect(apiClient.delete).not.toHaveBeenCalled();
  });

  it.each([
    ['criar', 'post', () => categoriaService.criar({ nome: 'Inclusão digital' }), 409],
    ['atualizar', 'put', () => categoriaService.atualizar(4, { nome: 'Inclusão digital', motivo: 'Corrige a letra maiúscula.' }), 404],
    ['remover', 'post', () => categoriaService.remover(4, { motivo: 'Tema já coberto por outra.' }), 409],
  ])('RF-09 / CA-2, CA-7, CA-9: %s repassa o erro do apiClient', async (_funcao, verbo, chamar, status) => {
    const erro = Object.assign(new Error('Recusado.'), { status });
    apiClient[verbo].mockRejectedValue(erro);

    await expect(chamar()).rejects.toBe(erro);
  });
});
