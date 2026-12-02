// Único ponto que fala com a rede (RS-24: caminho relativo; RS-07: nada no armazenamento do navegador).
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const MSG_INESPERADO = 'Ocorreu um erro inesperado. Tente de novo mais tarde.';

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
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new ErroApi(0, MSG_REDE);
  }

  if (resposta.ok) return resposta.status === 204 ? undefined : resposta.json();

  // application/problem+json (RS-23): só `detail` e `campos` chegam à tela, nunca o erro bruto.
  const problema = await resposta.json().catch(() => ({}));
  const mensagem = typeof problema.detail === 'string' ? problema.detail : MSG_INESPERADO;
  throw new ErroApi(resposta.status, mensagem, problema.campos);
}

export default {
  get: (caminho) => requisitar('GET', caminho),
  post: (caminho, corpo) => requisitar('POST', caminho, corpo),
  put: (caminho, corpo) => requisitar('PUT', caminho, corpo),
  delete: (caminho) => requisitar('DELETE', caminho),
};
