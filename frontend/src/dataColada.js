// RF-01 / CA-13, RNF-10 / CA-11, RS-34: a data colada é lida só por estes formatos, sem Date.parse: dd/mm/aaaa (dia e mês de 1 ou 2
// algarismos; separador /, -, . ou espaço), ddmmaaaa e aaaa-mm-dd. O ano tem sempre 4 algarismos; o dia vem antes do mês.
const DIA_MES_ANO = /^([0-9]{1,2})[./ -]([0-9]{1,2})[./ -]([0-9]{4})$|^([0-9]{2})([0-9]{2})([0-9]{4})$/;
const ANO_MES_DIA = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;
const doisDigitos = (n) => n.padStart(2, '0');

// Devolve { dia, mes, ano } com dia e mês de 2 algarismos, ou null quando o texto não fecha uma data inteira dentro das faixas
// (dia 1 a 31, mês 1 a 12 e o ano dentro de `anos`: sem as faixas, aaaammdd era lido como ddmmaaaa). Não confere se a data existe: isso é de
// validarData. A data de nascimento aceita qualquer ano de 4 algarismos (RF-01 / CA-13, F7-12): a página mostra na hora a frase dos 120 anos
// ou a dos 18, em vez de "não entendemos".
export function lerDataColada(texto, anos = [1900, 2100]) {
  const iso = ANO_MES_DIA.exec(texto);
  const [d, m, a] = iso ? [iso[3], iso[2], iso[1]] : (DIA_MES_ANO.exec(texto) ?? []).slice(1).filter(Boolean);
  const dentro = a && d >= 1 && d <= 31 && m >= 1 && m <= 12 && a >= anos[0] && a <= anos[1];
  return dentro ? { dia: doisDigitos(d), mes: doisDigitos(m), ano: a } : null;
}

const SO_ALGARISMOS = /^[0-9]+$/;

// Colagem que segue a regra do campo (só algarismos, cortados no tamanho): vazia, ou só algarismos que não têm o formato de uma data
// inteira. Os 8 algarismos de ddmmaaaa fora das faixas (20081202) não seguem o campo: são recusados.
export const segueOCampo = (texto) => !texto || (SO_ALGARISMOS.test(texto) && !DIA_MES_ANO.test(texto));
export const NAO_ENTENDEMOS = 'Não entendemos a data colada. Digite o dia, o mês e o ano.';
