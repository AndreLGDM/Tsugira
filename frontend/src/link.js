// RS-21, ADR-034: a tela completa e confere o link; quem decide é a API, que não completa nada.
const MSG_HTTP = 'Endereços com http:// não são aceitos. Use um que comece com https://.';
const MSG_INVALIDO = 'Digite um endereço válido, como https://exemplo.org.';

// Nome de servidor: o trecho antes da primeira "/".
const servidorDe = (texto) => texto.split('/')[0];

// Só completa texto sem ":" (sem esquema), sem espaço, com ponto e sem "@" no nome de servidor (e-mail não vira link).
export function completarLink(valor) {
  const servidor = servidorDe(valor);
  if (valor.includes(':') || /\s/.test(valor) || !servidor.includes('.') || servidor.includes('@')) return valor;
  return `https://${valor}`;
}

// RF-08 / CA-22: o nome do servidor em ASCII (punycode), lido com o URL do navegador; null se o texto não for um endereço.
export function nomeDoServidor(link) {
  try {
    return new URL(link).hostname;
  } catch {
    return null;
  }
}

// Recebe o valor já completado; devolve a mensagem ou undefined.
export function validarLink(valor) {
  if (valor === '') return undefined;
  if (valor.startsWith('http://')) return MSG_HTTP;
  if (!valor.startsWith('https://') || /\s/.test(valor) || /[\u0000-\u001f\u007f-\u009f]/.test(valor) || valor.length > 255) return MSG_INVALIDO;
  // Igual ao java.net.URI do servidor (que recusa também caracteres de controle, C0, DEL e C1, em qualquer parte): new URL aceita "https://www.gov.br@site-falso.example" (LK-4), "_" e acento no nome do
  // servidor, "|" no caminho e "%zz". Nome do servidor em rótulos de [a-z0-9-] sem hífen nas pontas e sem rótulo vazio, porta
  // opcional; no resto, sem os caracteres que o URI recusa, sem "%" fora de "%XX" e com no máximo um "#". Quando o nome tem
  // ponto, o último rótulo começa com letra; "[" e "]" só são recusados no caminho (antes de "?" e "#"); o "@" é conferido
  // entre "https://" e a primeira "/" (LK-4), então "https://exemplo.org?x=a@b" é recusado.
  const partes = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.?)(:\d*)?([/?#].*)?$/i.exec(valor.slice('https://'.length));
  const resto = partes?.[6] ?? '';
  const caminho = resto.split(/[?#]/)[0];
  if (
    !partes ||
    servidorDe(valor.slice('https://'.length)).includes('@') ||
    /["<>\\^`{|}]|%(?![0-9a-f]{2})/i.test(resto) ||
    /[[\]]/.test(caminho) ||
    resto.split('#').length > 2 ||
    (/\.\d[^.]*\.?$/.test(partes[1]) && !/^(\d{1,3}\.){3}\d{1,3}$/.test(partes[1]))
  )
    return MSG_INVALIDO;
  try {
    new URL(valor);
  } catch {
    return MSG_INVALIDO;
  }
  return undefined;
}
