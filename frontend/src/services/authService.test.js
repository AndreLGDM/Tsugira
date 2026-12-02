const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./apiClient', () => ({ default: apiClient, ...apiClient }));

import * as modulo from './authService';

const authService = modulo.default ?? modulo;

beforeEach(() => vi.resetAllMocks());

describe('authService', () => {
  it('UC-03: entrar(credenciais) faz post("/api/auth/login", credenciais) e devolve o usuário', async () => {
    const credenciais = { email: 'maria@exemplo.com', senha: 'Tsugira#2026a' };
    const usuario = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true };
    apiClient.post.mockResolvedValue(usuario);

    await expect(authService.entrar(credenciais)).resolves.toEqual(usuario);

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/auth/login', credenciais]);
  });

  it('UC-03: entrar repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('E-mail ou senha inválidos.'), { status: 401 });
    apiClient.post.mockRejectedValue(erro);

    await expect(authService.entrar({ email: 'maria@exemplo.com', senha: 'errada123' })).rejects.toBe(erro);
  });

  it('UC-04: sair() faz post("/api/auth/logout")', async () => {
    apiClient.post.mockResolvedValue(undefined);

    await authService.sair();

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0][0]).toBe('/api/auth/logout');
  });
});
