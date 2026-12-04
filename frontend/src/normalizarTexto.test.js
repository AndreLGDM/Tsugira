import { contarPontos, normalizarTexto } from './normalizarTexto';

// classes.md, "Frontend da fatia 4": normalizarNome e contarPontos saem de regrasDaCategoria.js e passam a morar aqui, sem cópia,
// com o nome normalizarTexto. Só servem para a tela contar o tamanho e conferir a letra; quem normaliza de verdade é o servidor.
describe('normalizarTexto', () => {
  it.each([
    ['  Curso gratuito de   informática básica ', 'Curso gratuito de informática básica'],
    ['Recife ', 'Recife'],
    ['\tRua da Aurora,\n100 ', 'Rua da Aurora, 100'],
    ['   ', ''],
  ])('RS-17, RF-11 / CA-10: "%s" vira "%s" (pontas aparadas e espaços seguidos reduzidos a um)', (bruto, esperado) => {
    expect(normalizarTexto(bruto)).toBe(esperado);
  });

  it('RS-17: não tira caracteres invisíveis (isso é do servidor, RS-16)', () => {
    expect(normalizarTexto('Recife​')).toBe('Recife​');
  });
});

describe('contarPontos', () => {
  it('RS-17, RF-09 / CA-15: conta pontos de código, como o servidor: "𝐀" (U+1D400) é um caractere', () => {
    expect(contarPontos('𝐀bc')).toBe(3);
    expect(contarPontos('Recife')).toBe(6);
  });
});
