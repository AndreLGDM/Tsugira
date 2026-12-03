// RNF-10 / CA-5: "2026-12-31" vira "31/12/2026" e "2027-01-05T14:00" vira "05/01/2027 às 14:00".
// Só recorta o texto da API: sem Date, nenhum fuso desloca o dia.
export default function formatarData(valor) {
  const [ano, mes, dia] = valor.slice(0, 10).split('-');
  const data = `${dia}/${mes}/${ano}`;
  return valor.length > 10 ? `${data} às ${valor.slice(11, 16)}` : data;
}
