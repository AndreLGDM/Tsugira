import { formatarCnpj, validarCnpj } from './cnpj';

const INVALIDO = 'CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.';

// classes.md, "Frontend da fatia 6": a mesma regra do CnpjValidoValidator (vazio passa; teto bruto de 30; módulo 11, também no formato
// alfanumérico); não chama a API (RS-17, RS-52)
describe('validarCnpj (src/cnpj.js)', () => {
  it.each([
    ['vazio', ''],
    ['só espaços', '   '],
  ])('RF-03 / CA-14, RS-52: campo %s não tem erro (o CNPJ é opcional)', (_caso, cnpj) => {
    expect(validarCnpj(cnpj)).toBeFalsy();
  });

  it.each([
    ['com pontos, barra e traço', '11.222.333/0001-81'],
    ['só com números', '11222333000181'],
    ['alfanumérico em minúsculas e formatado', '12.abc.345/01de-35'],
    ['alfanumérico em maiúsculas', '12ABC34501DE35'],
    ['da mesma empresa, outra filial', '11222333000262'],
    ['formatado e cercado de espaços, com 30 caracteres no valor bruto', `${' '.repeat(6)}11.222.333/0001-81${' '.repeat(6)}`],
    // igual ao Organizacao.normalizarCnpj do backend, que tira todo espaço (\s) junto da pontuação (correção do /gate da fatia 6)
    ['com espaços no meio da pontuação', ' 11 . 222 . 333 / 0001 - 81 '],
    ['com um espaço no meio dos números', '11222333 000181'],
    ['com espaço não separável (U+00A0) no meio', '11222333 000181'],
  ])('RF-03 / CA-14, RF-07 / CA-7, RS-52: CNPJ válido %s não tem erro', (_caso, cnpj) => {
    expect(validarCnpj(cnpj)).toBeFalsy();
  });

  it.each([
    ['com o dígito verificador errado', '11.222.333/0001-82'],
    ['com 13 posições', '1122233300018'],
    ['com 15 posições', '112223330001810'],
    ['com as posições todas iguais', '11.111.111/1111-11'],
    ['com um caractere fora do formato', '11.222.333/0001-8!'],
    ['com letra no dígito verificador', '12ABC34501DE3A'],
    ['com mais de 30 caracteres no valor bruto', `${' '.repeat(13)}11.222.333/0001-81`],
  ])('RF-03 / CA-14, RS-52, RS-17: CNPJ %s mostra a mensagem do servidor', (_caso, cnpj) => {
    expect(validarCnpj(cnpj)).toBe(INVALIDO);
  });
});

describe('formatarCnpj (src/cnpj.js)', () => {
  it.each([
    ['11222333000181', '11.222.333/0001-81'],
    ['12ABC34501DE35', '12.ABC.345/01DE-35'],
  ])('RF-07 / CA-7, RF-08 / CA-37: %s aparece como %s', (gravado, exibido) => {
    expect(formatarCnpj(gravado)).toBe(exibido);
  });
});
