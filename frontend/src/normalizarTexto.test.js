import { chaveDeComparacao, contarPontos, normalizarTexto } from './normalizarTexto';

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

// cidade pela lista do IBGE (classes.md): chaveDeComparacao espelha TextoNormalizado.chaveDeComparacao do servidor: sem acentos, em
// minúsculas, só letras e algarismos. O CampoDeCidade a usa nas sugestões e no naLista.
describe('chaveDeComparacao', () => {
  it.each([
    ['Recife', 'recife'],
    ['RECIFE ', 'recife'],
    ['Récife', 'recife'],
    ['São Paulo', 'saopaulo'],
    ['sao  paulo', 'saopaulo'],
    ['Embu-Guaçu', 'embuguacu'],
    ['embu guacu', 'embuguacu'],
    ["Santa Bárbara d'Oeste", 'santabarbaradoeste'],
    ['santa barbara d’oeste', 'santabarbaradoeste'],
  ])('RF-03 / CA-18, RS-17: "%s" tem a chave "%s"', (texto, chave) => {
    expect(chaveDeComparacao(texto)).toBe(chave);
  });

  it('RF-03 / CA-16, RS-17: como no servidor, os algarismos ficam na chave: "Recife 2" não tem a chave de "Recife"', () => {
    expect(chaveDeComparacao('Recife 2')).toBe('recife2');
    expect(chaveDeComparacao('Recife 2')).not.toBe(chaveDeComparacao('Recife'));
  });

  it('RS-20: texto com cara de expressão regular ou de HTML vira só letras e algarismos, sem lançar erro', () => {
    expect(chaveDeComparacao('.*')).toBe('');
    expect(chaveDeComparacao('(a+)+$')).toBe('a');
    expect(chaveDeComparacao('[')).toBe('');
    expect(chaveDeComparacao('\\')).toBe('');
    expect(chaveDeComparacao('<img src=x onerror=alert(1)>')).toBe('imgsrcxonerroralert1');
  });
});
