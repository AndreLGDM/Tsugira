// RS-16, RS-17: os três passos do servidor (TextoNormalizado.java), nesta ordem: espaços do Unicode viram U+0020; controle, formato
// e a lista fechada de invisíveis saem; pontas aparadas e espaços seguidos reduzidos a um. O servidor confere o teto do valor bruto.
const ESPACOS = /[\t-\r \u0085\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]+/gu;
const INVISIVEIS = /[\p{Cc}\p{Cf}\u034F\u115F\u1160\u17B4\u17B5\u180B-\u180D\u180F\u2800\u3164\uFFA0\uFE00-\uFE0F\u{E0100}-\u{E01EF}]/gu;

export const normalizarTexto = (texto) => texto.replace(ESPACOS, ' ').replace(INVISIVEIS, '').replace(/ {2,}/gu, ' ').trim();

// O servidor conta pontos de código ("𝐀", U+1D400, é um caractere, embora ocupe duas unidades no JavaScript).
export const contarPontos = (texto) => [...texto].length;

// Espelho de TextoNormalizado.chaveDeComparacao: sem acentos, em minúsculas, só letras e algarismos (expressões fixas, RS-20).
export const chaveDeComparacao = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
