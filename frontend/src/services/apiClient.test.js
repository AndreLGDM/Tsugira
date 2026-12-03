import * as modulo from './apiClient';

// classes.md chama get, post, put e delete no apiClient; delete é palavra reservada, então vale objeto padrão ou exportações nomeadas
const apiClient = modulo.default ?? modulo;

const CSRF = 'token-csrf-de-teste';

function resposta(status, corpo) {
  if (corpo === undefined) return new Response(null, { status });
  const tipo = status >= 400 ? 'application/problem+json' : 'application/json';
  return new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': tipo } });
}

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn(() => Promise.resolve(resposta(200, {})));
  vi.stubGlobal('fetch', fetchMock);
  document.cookie = `XSRF-TOKEN=${CSRF}; path=/`;
});

afterEach(() => {
  // a função de aoReceber401 fica guardada no módulo: cada teste parte de uma função que não faz nada
  apiClient.aoReceber401?.(() => {});
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
});

const urlDa = (n) => String(fetchMock.mock.calls[n][0]);
const initDa = (n) => fetchMock.mock.calls[n][1] ?? {};

describe('apiClient', () => {
  it('RS-24: o apiClient chama a API por caminho relativo', async () => {
    await apiClient.get('/api/usuarios/eu');

    expect(urlDa(0)).toMatch(/^\/api\/usuarios\/eu/);
  });

  it('RS-07: o apiClient envia as credenciais e não grava nada no armazenamento do navegador', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    await apiClient.get('/api/usuarios/eu');
    await apiClient.post('/api/auth/login', { email: 'maria@exemplo.com', senha: 'Tsugira#2026a' });

    expect(['include', 'same-origin']).toContain(initDa(0).credentials);
    expect(['include', 'same-origin']).toContain(initDa(1).credentials);
    expect(setItem).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it.each([
    ['post', 'POST'],
    ['put', 'PUT'],
    ['delete', 'DELETE'],
  ])('RS-08: o apiClient envia X-XSRF-TOKEN em POST, PUT e DELETE (%s)', async (funcao, metodo) => {
    await apiClient[funcao]('/api/recurso-de-teste', funcao === 'delete' ? undefined : { campo: 'valor' });

    expect(initDa(0).method).toBe(metodo);
    expect(new Headers(initDa(0).headers).get('X-XSRF-TOKEN')).toBe(CSRF);
  });

  it('UC-01: post envia o corpo em JSON', async () => {
    const dados = { nome: 'Maria Souza', email: 'maria@exemplo.com' };

    await apiClient.post('/api/usuarios', dados);

    expect(JSON.parse(initDa(0).body)).toEqual(dados);
    expect(new Headers(initDa(0).headers).get('Content-Type')).toMatch(/application\/json/);
  });

  it('UC-05: em caso de sucesso, devolve o corpo da resposta', async () => {
    const usuario = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO' };
    fetchMock.mockResolvedValueOnce(resposta(200, usuario));

    await expect(apiClient.get('/api/usuarios/eu')).resolves.toEqual(usuario);
  });

  it('UC-04: resposta 204 sem corpo é sucesso', async () => {
    fetchMock.mockResolvedValueOnce(resposta(204));

    // rejeitar aqui (por exemplo, ao tentar ler JSON de corpo vazio) reprova o teste
    await apiClient.post('/api/auth/logout');

    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('RF-01 / CA-3: erro 400 em problem+json rejeita com status, mensagem e campos', async () => {
    const campos = { nome: 'Mensagem do servidor sobre o nome.', senha: 'A senha deve ter pelo menos 8 caracteres.' };
    fetchMock.mockResolvedValueOnce(
      resposta(400, { type: 'about:blank', title: 'Dados inválidos', status: 400, detail: 'Um ou mais campos estão inválidos.', campos }),
    );

    const erro = await apiClient.post('/api/usuarios', {}).catch((e) => e);

    expect(erro.status).toBe(400);
    expect(erro.campos).toEqual(campos);
    expect(erro.message ?? erro.mensagem).toBe('Um ou mais campos estão inválidos.');
  });

  it('RF-04 / CA-2: erro 401 rejeita com o status e a mensagem do servidor', async () => {
    fetchMock.mockResolvedValueOnce(
      resposta(401, { type: 'about:blank', title: 'Unauthorized', status: 401, detail: 'E-mail ou senha incorretos. Confira os dados e tente de novo.' }),
    );

    const erro = await apiClient.post('/api/auth/login', { email: 'maria@exemplo.com', senha: 'errada123' }).catch((e) => e);

    expect(erro.status).toBe(401);
    expect(erro.message ?? erro.mensagem).toBe('E-mail ou senha incorretos. Confira os dados e tente de novo.');
  });

  it.each([
    [200, 'get', '/api/recurso-de-teste'],
    [201, 'post', '/api/recurso-de-teste'],
    [202, 'post', '/api/auth/senha/pedido'],
  ])('UC-07, UC-36: resposta %i sem corpo resolve com undefined, sem tentar ler JSON', async (status, funcao, caminho) => {
    fetchMock.mockResolvedValueOnce(resposta(status));

    await expect(apiClient[funcao](caminho, funcao === 'get' ? undefined : { campo: 'valor' })).resolves.toBeUndefined();
  });

  it('RF-06 / CA-7: com status 401, chama a função registrada com aoReceber401 antes de rejeitar o erro', async () => {
    const ordem = [];
    apiClient.aoReceber401(() => ordem.push('função do 401'));
    fetchMock.mockResolvedValueOnce(resposta(401, { type: 'about:blank', title: 'Não autenticado', status: 401, detail: 'Sessão inválida.' }));

    const erro = await apiClient.get('/api/usuarios/eu').catch((e) => {
      ordem.push('erro rejeitado');
      return e;
    });

    expect(erro.status).toBe(401);
    expect(ordem).toEqual(['função do 401', 'erro rejeitado']);
  });

  it.each([
    [200, { id: 1 }],
    [204, undefined],
    [400, { detail: 'Um ou mais campos estão inválidos.', campos: { nome: 'Informe o nome.' } }],
    [403, { detail: 'Você não tem permissão para esta operação.' }],
    [429, { detail: 'Muitas tentativas. Aguarde 15 minutos e tente de novo.' }],
    [500, { detail: 'Ocorreu um erro inesperado. Tente de novo mais tarde.' }],
  ])('RF-06 / CA-7: com status %i, a função do 401 não é chamada', async (status, corpo) => {
    const funcao = vi.fn();
    apiClient.aoReceber401(funcao);
    fetchMock.mockResolvedValueOnce(resposta(status, corpo));

    await apiClient.post('/api/recurso-de-teste', { campo: 'valor' }).catch(() => {});

    expect(funcao).not.toHaveBeenCalled();
  });

  it('RF-06 / CA-7: com falha de rede, a função do 401 não é chamada', async () => {
    const funcao = vi.fn();
    apiClient.aoReceber401(funcao);
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const erro = await apiClient.get('/api/usuarios/eu').catch((e) => e);

    expect(erro.status).toBe(0);
    expect(funcao).not.toHaveBeenCalled();
  });

  it('RF-06 / CA-7: só existe uma função registrada: registrar outra substitui a anterior', async () => {
    const primeira = vi.fn();
    const segunda = vi.fn();
    apiClient.aoReceber401(primeira);
    apiClient.aoReceber401(segunda);
    fetchMock.mockResolvedValueOnce(resposta(401, { detail: 'Sessão inválida.' }));

    await apiClient.delete('/api/recurso-de-teste').catch(() => {});

    expect(primeira).not.toHaveBeenCalled();
    expect(segunda).toHaveBeenCalledOnce();
  });

  it('RS-07: registrar a função do 401 e receber o 401 não grava nada no armazenamento do navegador', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    apiClient.aoReceber401(() => {});
    fetchMock.mockResolvedValueOnce(resposta(401, { detail: 'Sessão inválida.' }));

    await apiClient.get('/api/usuarios/eu').catch(() => {});

    expect(setItem).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});

// classes.md, apiClient: get(caminho, parametros), com `parametros` como o objeto da consulta (fatia 2); UC-25 manda status e page
describe('apiClient.get com parâmetros (UC-25)', () => {
  const consultaDa = (n) => new URL(urlDa(n), 'http://localhost').searchParams;

  it('UC-25, RS-24: monta a query string com os parâmetros, no mesmo caminho relativo', async () => {
    await apiClient.get('/api/organizacoes', { status: 'PENDENTE', page: 1 });

    expect(urlDa(0)).toBe('/api/organizacoes?status=PENDENTE&page=1');
    expect(initDa(0).method).toBe('GET');
  });

  it('UC-25: parâmetro undefined, null ou vazio fica fora da consulta, e page 0 continua nela', async () => {
    await apiClient.get('/api/organizacoes', { status: '', page: 0, size: undefined });
    await apiClient.get('/api/organizacoes', { status: null, page: 2, size: 20 });

    expect(urlDa(0)).toBe('/api/organizacoes?page=0');
    expect(urlDa(1)).toBe('/api/organizacoes?page=2&size=20');
  });

  it('UC-25: com todos os parâmetros vazios, ou sem parâmetros, o caminho vai sem "?"', async () => {
    await apiClient.get('/api/organizacoes', { status: undefined, page: null, size: '' });
    await apiClient.get('/api/organizacoes', {});
    await apiClient.get('/api/usuarios/eu');

    expect(urlDa(0)).toBe('/api/organizacoes');
    expect(urlDa(1)).toBe('/api/organizacoes');
    expect(urlDa(2)).toBe('/api/usuarios/eu');
  });

  it('UC-25: os valores são codificados: "&", "=", "#", espaço e acento não quebram nem acrescentam parâmetros', async () => {
    await apiClient.get('/api/organizacoes', { status: 'A B&size=999#ç', page: 0 });

    const consulta = consultaDa(0);
    expect([...consulta.keys()]).toEqual(['status', 'page']);
    expect(consulta.get('status')).toBe('A B&size=999#ç');
    expect(consulta.get('page')).toBe('0');
    expect(urlDa(0)).not.toContain('#');
  });
});
