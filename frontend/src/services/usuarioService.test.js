const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './usuarioService';

const usuarioService = modulo.default ?? modulo;

beforeEach(() => vi.resetAllMocks());

describe('usuarioService', () => {
  it('UC-01: cadastrarCidadao(dados) faz post("/api/usuarios", dados) e devolve a resposta', async () => {
    const dados = {
      nome: 'Maria Souza',
      email: 'maria@exemplo.com',
      senha: 'Tsugira#2026a',
      dataNascimento: '1990-05-10',
      aceitePrivacidade: true,
    };
    const criado = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true };
    apiClient.post.mockResolvedValue(criado);

    await expect(usuarioService.cadastrarCidadao(dados)).resolves.toEqual(criado);

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios', dados]);
  });

  it('UC-01: cadastrarCidadao repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('Este e-mail já está cadastrado.'), { status: 409 });
    apiClient.post.mockRejectedValue(erro);

    await expect(usuarioService.cadastrarCidadao({})).rejects.toBe(erro);
  });

  it('UC-05: buscarEu() faz get("/api/usuarios/eu")', async () => {
    const usuario = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };
    apiClient.get.mockResolvedValue(usuario);

    await expect(usuarioService.buscarEu()).resolves.toEqual(usuario);

    expect(apiClient.get).toHaveBeenCalledOnce();
    expect(apiClient.get.mock.calls[0][0]).toBe('/api/usuarios/eu');
  });
});
