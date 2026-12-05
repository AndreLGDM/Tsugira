const INVALIDO = 'CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.';
const PESOS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

// módulo 11 do CNPJ numérico e do alfanumérico: cada caractere vale o código dele menos 48 ('0' a '9' = 0 a 9, 'A' a 'Z' = 17 a 42)
function digito(base) {
  const soma = [...base].reduce((total, c, i) => total + (c.charCodeAt(0) - 48) * PESOS[PESOS.length - base.length + i], 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

// espelha o Organizacao.normalizarCnpj: tira espaços (o s do JS inclui o U+00A0), ponto, barra e hífen
export const semPontuacao = (cnpj) => cnpj.replace(/[\s\u00A0./-]/g, '').toUpperCase();

// RS-17, RS-52: espelha o CnpjValidoValidator; vazio passa (o CNPJ é opcional) e o teto de 30 vale no valor bruto.
export function validarCnpj(cnpj) {
  if (cnpj.length > 30) return INVALIDO;
  const valor = semPontuacao(cnpj);
  if (!valor) return undefined;
  if (!/^[0-9A-Z]{12}\d{2}$/.test(valor) || /^(.)\1+$/.test(valor)) return INVALIDO;
  const base = valor.slice(0, 12);
  const primeiro = digito(base);
  return valor.slice(12) === `${primeiro}${digito(base + primeiro)}` ? undefined : INVALIDO;
}

// só para exibir: 14 posições gravadas viram 11.222.333/0001-81
export const formatarCnpj = (c) => `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;
