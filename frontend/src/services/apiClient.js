import { MSG_REDE } from '../mensagens';

// Único ponto que fala com a rede (RS-24: caminho relativo; RS-07: nada no armazenamento do navegador).
const PRAZO_MS = 20000;
const MSG_INESPERADO = 'Ocorreu um erro inesperado. Tente de novo mais tarde.';
const MSG_SERVICO = 'O serviço não respondeu. Aguarde um minuto e tente de novo.';

class ErroApi extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

// RS-08: o cookie XSRF-TOKEN é legível de propósito; o token de sessão é HttpOnly e nunca passa por aqui.
function lerTokenCsrf() {
  const par = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='));
  return par ? decodeURIComponent(par.slice('XSRF-TOKEN='.length)) : undefined;
}

// RF-06 / CA-7: uma só função (a do SessaoProvider) é avisada de todo 401; registrar outra substitui a anterior.
let quandoReceber401 = () => {};

async function requisitar(metodo, caminho, corpo) {
  const cabecalhos = new Headers();
  if (corpo !== undefined) cabecalhos.set('Content-Type', 'application/json');
  if (metodo !== 'GET') {
    const token = lerTokenCsrf();
    if (token) cabecalhos.set('X-XSRF-TOKEN', token);
  }

  let resposta;
  try {
    resposta = await fetch(caminho, {
      method: metodo,
      headers: cabecalhos,
      credentials: 'same-origin',
      signal: AbortSignal.timeout(PRAZO_MS), // RNF-10 / CA-16: sem resposta em 20 s o pedido cai no catch como falha de rede
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new ErroApi(0, MSG_REDE);
  }

  if (resposta.ok) {
    // 204 e qualquer 2xx sem corpo (ex.: 202 do pedido de senha) resolvem com undefined, sem tentar ler JSON
    const texto = await resposta.text();
    if (!texto) return undefined;
    try {
      return JSON.parse(texto);
    } catch {
      // RNF-10 / CA-19: 2xx que não é JSON (o index.html devolvido no lugar da API) é erro, nunca um SyntaxError solto
      throw new ErroApi(resposta.status, MSG_INESPERADO);
    }
  }

  // application/problem+json (RS-23): só `detail` e `campos` chegam à tela, nunca o erro bruto.
  const problema = await resposta.json().catch(() => ({}));
  if (resposta.status === 401) quandoReceber401();
  // RNF-10 / CA-19: 502, 503 e 504 que não vêm da API (proxy da hospedagem) não trazem application/problem+json
  if ([502, 503, 504].includes(resposta.status) && !resposta.headers.get('Content-Type')?.includes('application/problem+json')) {
    throw new ErroApi(resposta.status, MSG_SERVICO);
  }
  const mensagem = typeof problema.detail === 'string' ? problema.detail : MSG_INESPERADO;
  throw new ErroApi(resposta.status, mensagem, problema.campos);
}

export default {
  aoReceber401: (funcao) => {
    quandoReceber401 = funcao;
  },
  get: (caminho, parametros = {}) => {
    // UC-25: undefined, null e '' ficam fora da consulta; 0 continua
    const consulta = new URLSearchParams(Object.entries(parametros).filter(([, v]) => v != null && v !== '')).toString();
    return requisitar('GET', consulta ? `${caminho}?${consulta}` : caminho);
  },
  post: (caminho, corpo) => requisitar('POST', caminho, corpo),
  put: (caminho, corpo) => requisitar('PUT', caminho, corpo),
  delete: (caminho) => requisitar('DELETE', caminho),
};
