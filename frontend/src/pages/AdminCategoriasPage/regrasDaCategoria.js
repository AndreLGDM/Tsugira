import { contarPontos, normalizarTexto } from '../../normalizarTexto';

// Espelha o CategoriaRequest do backend (RS-17, RF-09 / CA-11, CA-14, CA-15, CA-18). Devolve só as mensagens que valem, por campo.

// CA-18: `atual` é o nome gravado, na edição; mudar só as maiúsculas é renomear, então a comparação é exata depois de normalizar.
function validarNome(bruto, atual) {
  const nome = normalizarTexto(bruto);
  if (!nome) return 'Informe o nome da categoria.';
  const tamanho = contarPontos(nome);
  if (tamanho < 3 || tamanho > 60) return 'O nome deve ter de 3 a 60 caracteres.';
  if (!/\p{L}/u.test(nome)) return 'Escreva o nome com pelo menos uma letra.';
  if (atual !== undefined && nome === normalizarTexto(atual)) return 'O nome é igual ao atual. Mude o nome ou escolha Cancelar.';
  return undefined;
}

// CA-11: o motivo não é aparado, o tamanho vale no valor bruto; só o vazio ou em branco tem mensagem própria.
function validarMotivo(motivo) {
  if (!motivo.trim()) return 'Informe o motivo.';
  return motivo.length < 10 || motivo.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}

// `modo`: criar só tem nome, remover só tem motivo, editar tem os dois. `atual`: nome gravado da categoria (só na edição).
export function validarCategoria({ nome, motivo }, modo, atual) {
  return {
    nome: modo === 'remover' ? undefined : validarNome(nome, modo === 'editar' ? atual : undefined),
    motivo: modo === 'criar' ? undefined : validarMotivo(motivo),
  };
}
