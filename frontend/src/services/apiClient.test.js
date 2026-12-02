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
      resposta(401, { type: 'about:blank', title: 'Unauthorized', status: 401, detail: 'E-mail ou senha inválidos.' }),
    );

    const erro = await apiClient.post('/api/auth/login', { email: 'maria@exemplo.com', senha: 'errada123' }).catch((e) => e);

    expect(erro.status).toBe(401);
    expect(erro.message ?? erro.mensagem).toBe('E-mail ou senha inválidos.');
  });
});
