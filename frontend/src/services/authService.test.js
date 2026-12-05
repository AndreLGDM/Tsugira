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

  it('UC-01, RS-47: consultarVazamento(dados) faz post("/api/auth/senha/vazamento", dados), só com a senha, e devolve a resposta', async () => {
    apiClient.post.mockResolvedValue({ vazada: true });

    await expect(authService.consultarVazamento({ senha: 'Tsugira#2026a' })).resolves.toEqual({ vazada: true });

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/auth/senha/vazamento', { senha: 'Tsugira#2026a' }]);
  });

  it('UC-01, RS-47: consultarVazamento repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('Ocorreu um erro inesperado. Tente de novo mais tarde.'), { status: 500 });
    apiClient.post.mockRejectedValue(erro);

    await expect(authService.consultarVazamento({ senha: 'Tsugira#2026a' })).rejects.toBe(erro);
  });

  // fatia 6 (UC-36, UC-37)
  it('UC-36, RS-33: pedirRedefinicao(dados) faz post("/api/auth/senha/pedido", dados), com o e-mail só no corpo', async () => {
    apiClient.post.mockResolvedValue(undefined);

    await authService.pedirRedefinicao({ email: 'maria@exemplo.com' });

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/auth/senha/pedido', { email: 'maria@exemplo.com' }]);
  });

  it('UC-36: pedirRedefinicao repassa o 429 do apiClient', async () => {
    const erro = Object.assign(new Error('Muitos pedidos. Aguarde até 1 hora e tente de novo.'), { status: 429 });
    apiClient.post.mockRejectedValue(erro);

    await expect(authService.pedirRedefinicao({ email: 'maria@exemplo.com' })).rejects.toBe(erro);
  });

  it('UC-37, RS-41: redefinirSenha(dados) faz post("/api/auth/senha/redefinicao", dados), com o token só no corpo, e devolve a resposta', async () => {
    const dados = { token: 'a'.repeat(43), senha: 'Travessia#2027' };
    apiClient.post.mockResolvedValue({ senhaIgualAnterior: false });

    await expect(authService.redefinirSenha(dados)).resolves.toEqual({ senhaIgualAnterior: false });

    expect(apiClient.post).toHaveBeenCalledOnce();
    const [caminho, corpo] = apiClient.post.mock.calls[0];
    expect(caminho).toBe('/api/auth/senha/redefinicao');
    expect(caminho).not.toContain(dados.token);
    expect(corpo).toEqual(dados);
  });
});
