// RS-17: só para a tela conferir: apara as pontas e reduz os espaços seguidos. A tela envia o texto como foi digitado; quem tira os
// caracteres invisíveis, normaliza e confere o teto do valor bruto é o servidor (RS-16).
export const normalizarTexto = (texto) => texto.replace(/\s+/gu, ' ').trim();

// O servidor conta pontos de código ("𝐀", U+1D400, é um caractere, embora ocupe duas unidades no JavaScript).
export const contarPontos = (texto) => [...texto].length;
