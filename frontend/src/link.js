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

// Recebe o valor já completado; devolve a mensagem ou undefined.
export function validarLink(valor) {
  if (valor === '') return undefined;
  if (valor.startsWith('http://')) return MSG_HTTP;
  if (!valor.startsWith('https://') || /\s/.test(valor) || valor.length > 255) return MSG_INVALIDO;
  // new URL lê "https://www.gov.br@site-falso.example" sem erro: o "@" antes da primeira "/" é conferido no texto (LK-4)
  if (servidorDe(valor.slice('https://'.length)).includes('@')) return MSG_INVALIDO;
  try {
    new URL(valor);
  } catch {
    return MSG_INVALIDO;
  }
  return undefined;
}
