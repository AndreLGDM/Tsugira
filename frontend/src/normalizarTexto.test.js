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

  // /gate da fatia 4, rodada 1 (S2): a tela confere o tamanho e o vazio com o mesmo texto que o servidor vai guardar (RS-16, passos 1 a 3)
  it.each([
    ['Recife\u200B', 'Recife'],
    ['Re\uFEFFcife', 'Recife'],
    ['Re\u00ADci\u2060fe', 'Recife'],
    ['\u00A0\u200B\u00A0\u200B', ''],
    ['São\u00A0Paulo', 'São Paulo'],
    ['Rua\u2007da\u3000Aurora', 'Rua da Aurora'],
  ])('RS-16, RS-17: como o servidor, troca os espaços do Unicode por espaço e tira os invisíveis: %j vira %j', (bruto, esperado) => {
    expect(normalizarTexto(bruto)).toBe(esperado);
  });
});

describe('contarPontos', () => {
  it('RS-17, RF-09 / CA-15: conta pontos de código, como o servidor: "𝐀" (U+1D400) é um caractere', () => {
    expect(contarPontos('𝐀bc')).toBe(3);
    expect(contarPontos('Recife')).toBe(6);
  });
});
