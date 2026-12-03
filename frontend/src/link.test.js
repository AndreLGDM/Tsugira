import { completarLink, validarLink } from './link';

const HTTP = 'Endereços com http:// não são aceitos. Use um que comece com https://.';
const INVALIDO = 'Digite um endereço válido, como https://exemplo.org.';

describe('completarLink', () => {
  it.each([
    ['exemplo.org', 'https://exemplo.org'],
    ['www.exemplo.org', 'https://www.exemplo.org'],
    ['exemplo.org/curso', 'https://exemplo.org/curso'],
  ])('RS-21 / LK-1: completa %s', (entrada, saida) => {
    expect(completarLink(entrada)).toBe(saida);
  });

  it.each(['', 'exemplo', '//exemplo.org', 'meu site.org', 'maria@exemplo.org', 'exemplo.org:8443', 'http://exemplo.org', 'javascript:alert(1)', 'data:text/html,x', 'https://exemplo.org'])(
    'RS-21 / LK-1, LK-4: devolve "%s" como veio',
    (entrada) => {
      expect(completarLink(entrada)).toBe(entrada);
    },
  );
});

describe('validarLink', () => {
  it.each(['', 'https://exemplo.org', 'https://exemplo.org/contato?email=a@b'])('RS-21: aceita "%s"', (entrada) => {
    expect(validarLink(entrada)).toBeUndefined();
  });

  it('RS-21 / LK-3: http:// tem mensagem própria', () => {
    expect(validarLink('http://exemplo.org')).toBe(HTTP);
    expect(validarLink('http://exemplo org')).toBe(HTTP);
  });

  it.each(['exemplo', 'HTTPS://exemplo.org', 'https://exemplo .org', 'https://', 'https://javascript:alert(1)', 'maria@exemplo.org', 'https://www.gov.br@site-falso.example', `https://exemplo.org/${'a'.repeat(250)}`])(
    'RS-21 / LK-2, LK-4: recusa "%s"',
    (entrada) => {
      expect(validarLink(entrada)).toBe(INVALIDO);
    },
  );
});
