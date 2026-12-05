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

  // fatia 6: as funções da tabela de serviços de classes.md (UC-06, UC-07, UC-08, UC-31, UC-32)
  it('UC-06: atualizarEu(dados) faz put("/api/usuarios/eu", dados) e devolve o usuário', async () => {
    const atualizado = { id: 1, nome: 'Maria Souza Lima', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };
    apiClient.put.mockResolvedValue(atualizado);

    await expect(usuarioService.atualizarEu({ nome: 'Maria Souza Lima' })).resolves.toEqual(atualizado);

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios/eu', { nome: 'Maria Souza Lima' }]);
  });

  it('UC-07, RS-33: alterarSenha(dados) faz put("/api/usuarios/eu/senha", dados), com as senhas só no corpo', async () => {
    const dados = { senhaAtual: 'Tsugira#2026a', novaSenha: 'Travessia#2027' };
    apiClient.put.mockResolvedValue(undefined);

    await usuarioService.alterarSenha(dados);

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios/eu/senha', dados]);
  });

  it('UC-08, RS-33: excluirConta(dados) faz post("/api/usuarios/eu/exclusao", dados), com a senha atual só no corpo', async () => {
    apiClient.post.mockResolvedValue(undefined);

    await usuarioService.excluirConta({ senhaAtual: 'Tsugira#2026a' });

    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios/eu/exclusao', { senhaAtual: 'Tsugira#2026a' }]);
  });

  it('UC-08: excluirConta repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('Senha atual incorreta.'), { status: 400 });
    apiClient.post.mockRejectedValue(erro);

    await expect(usuarioService.excluirConta({ senhaAtual: 'errada123' })).rejects.toBe(erro);
  });

  it('UC-31: listar(filtros, page) faz post("/api/usuarios/busca?page=" + page, filtros) e devolve a página', async () => {
    const pagina = { conteudo: [], pagina: 1, tamanho: 20, totalElementos: 0, totalPaginas: 0 };
    apiClient.post.mockResolvedValue(pagina);
    const filtros = { situacao: 'DESATIVADAS', perfil: 'ORGANIZACAO' };

    await expect(usuarioService.listar(filtros, 1)).resolves.toEqual(pagina);

    expect(apiClient.get).not.toHaveBeenCalled();
    expect(apiClient.post).toHaveBeenCalledOnce();
    expect(apiClient.post.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios/busca?page=1', filtros]);
  });

  it('UC-31, RS-33: listar leva o termo da busca só no corpo, nunca no caminho', async () => {
    apiClient.post.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    const filtros = { situacao: 'ATIVAS', busca: 'maria@exemplo.com' };

    await usuarioService.listar(filtros, 0);

    const [caminho, corpo] = apiClient.post.mock.calls[0];
    expect(caminho).toBe('/api/usuarios/busca?page=0');
    expect(caminho).not.toContain('maria');
    expect(corpo).toEqual(filtros);
  });

  it('UC-31: listar repassa o erro do apiClient', async () => {
    const erro = Object.assign(new Error('A busca deve ter de 2 a 254 caracteres.'), { status: 400, campos: { busca: 'A busca deve ter de 2 a 254 caracteres.' } });
    apiClient.post.mockRejectedValue(erro);

    await expect(usuarioService.listar({ situacao: 'ATIVAS', busca: 'a' }, 0)).rejects.toBe(erro);
  });

  it('UC-32, RS-51: alterarSituacao(id, dados) faz put("/api/usuarios/{id}/situacao", dados), com o motivo ao desativar', async () => {
    const resumo = { id: 3, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: false };
    apiClient.put.mockResolvedValue(resumo);
    const dados = { ativo: false, motivo: 'Publicou pedido de pagamento em nome de outra organização.' };

    await expect(usuarioService.alterarSituacao(3, dados)).resolves.toEqual(resumo);

    expect(apiClient.put).toHaveBeenCalledOnce();
    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios/3/situacao', dados]);
  });

  it('UC-32: alterarSituacao(id, { ativo: true }) reativa sem motivo', async () => {
    apiClient.put.mockResolvedValue({ id: 3, ativo: true });

    await usuarioService.alterarSituacao(3, { ativo: true });

    expect(apiClient.put.mock.calls[0].slice(0, 2)).toEqual(['/api/usuarios/3/situacao', { ativo: true }]);
  });
});
