// RF-01 / CA-13, RNF-10 / CA-11, RS-34: a data colada é lida só por estes formatos, sem Date.parse: dd/mm/aaaa (dia e mês de 1 ou 2
// algarismos; separador /, -, . ou espaço), ddmmaaaa e aaaa-mm-dd. O ano tem sempre 4 algarismos; o dia vem antes do mês.
const DIA_MES_ANO = /^([0-9]{1,2})[./ -]([0-9]{1,2})[./ -]([0-9]{4})$|^([0-9]{2})([0-9]{2})([0-9]{4})$/;
const ANO_MES_DIA = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;
const doisDigitos = (n) => n.padStart(2, '0');

// Devolve { dia, mes, ano } com dia e mês de 2 algarismos, ou null quando o texto não fecha uma data inteira.
// Não confere se a data existe: isso é de validarData.
export function lerDataColada(texto) {
  const iso = ANO_MES_DIA.exec(texto);
  if (iso) return { dia: iso[3], mes: iso[2], ano: iso[1] };
  const [d, m, a] = (DIA_MES_ANO.exec(texto) ?? []).slice(1).filter(Boolean);
  return a ? { dia: doisDigitos(d), mes: doisDigitos(m), ano: a } : null;
}

export const SO_ALGARISMOS = /^[0-9]+$/;
export const NAO_ENTENDEMOS = 'Não entendemos a data colada. Digite o dia, o mês e o ano.';
