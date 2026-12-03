// Espelha o CategoriaRequest do backend (RS-17, RF-09 / CA-11, CA-14, CA-15). Devolve só as mensagens que valem, por campo.
const INVISIVEIS = /[​-‍⁠﻿­‪-‮⁦-⁩]|(?![\t\n])\p{Cc}/gu;

// CA-14: some o que não se vê, os espaços Unicode viram espaço comum, as pontas são aparadas e os espaços seguidos viram um.
export const normalizarNome = (nome) => nome.replace(INVISIVEIS, '').replace(/\s+/gu, ' ').trim();

function validarNome(bruto) {
  const nome = normalizarNome(bruto);
  if (bruto.length > 200) return 'O nome deve ter de 3 a 60 caracteres.'; // teto do valor bruto, antes de normalizar
  if (!nome) return 'Informe o nome da categoria.';
  if (nome.length < 3 || nome.length > 60) return 'O nome deve ter de 3 a 60 caracteres.';
  if (!/\p{L}/u.test(nome)) return 'Escreva o nome com pelo menos uma letra.';
  return undefined;
}

// CA-11: o motivo não é aparado, o tamanho vale no valor bruto; só o vazio ou em branco tem mensagem própria.
function validarMotivo(motivo) {
  if (!motivo.trim()) return 'Informe o motivo.';
  return motivo.length < 10 || motivo.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}

// `modo`: criar só tem nome, remover só tem motivo, editar tem os dois.
export function validarCategoria({ nome, motivo }, modo) {
  return {
    nome: modo === 'remover' ? undefined : validarNome(nome),
    motivo: modo === 'criar' ? undefined : validarMotivo(motivo),
  };
}

// RF-09 / CA-16: falha de rede, 5xx ou 20 s sem resposta (status 0): não se sabe se o servidor gravou.
export const semConfirmacao = (erro) => erro.status === 0 || erro.status >= 500;
