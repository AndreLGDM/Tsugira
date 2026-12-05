import { validarMotivo } from './validacao';

const INFORME = 'Informe o motivo.';
const TAMANHO = 'O motivo deve ter de 10 a 500 caracteres.';

// classes.md, "Frontend da fatia 6": a regra do motivo do ADMIN sai de dentro da JanelaDeRemocao e passa a ser usada também pela
// JanelaDeDesativacao (UC-18, UC-32). O tamanho vale no valor bruto, como no servidor.
describe('validarMotivo (src/validacao.js)', () => {
  it.each([
    ['vazio', ''],
    ['só espaços', '     '],
  ])('RF-25 / CA-8, RF-18 / CA-3, RS-17: motivo %s pede "Informe o motivo."', (_caso, motivo) => {
    expect(validarMotivo(motivo)).toBe(INFORME);
  });

  it.each([
    ['"Mudança", 7 caracteres', 'Mudança'],
    ['9 caracteres', 'a'.repeat(9)],
    ['501 caracteres', 'a'.repeat(501)],
  ])('RF-25 / CA-8, RF-18 / CA-3, RS-17: motivo com %s pede de 10 a 500 caracteres', (_caso, motivo) => {
    expect(validarMotivo(motivo)).toBe(TAMANHO);
  });

  it.each([
    ['10 caracteres', 'a'.repeat(10)],
    ['500 caracteres', 'a'.repeat(500)],
    ['o motivo de RF-25 / CA-8', 'Publicou pedido de pagamento em nome de outra organização.'],
  ])('RF-25 / CA-8, RF-18 / CA-3: motivo com %s é aceito', (_caso, motivo) => {
    expect(validarMotivo(motivo)).toBeUndefined();
  });

  it('RF-18 / CA-3: o tamanho conta o valor bruto, com os espaços das pontas, como o servidor', () => {
    // "Mudança" com dois espaços de cada lado: 11 caracteres no valor bruto
    expect(validarMotivo('  Mudança  ')).toBeUndefined();
  });
});
