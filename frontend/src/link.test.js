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
  it.each(['', 'https://exemplo.org', 'https://exemplo.org/contato?email=a@b', 'https://exemplo.org/a%20b', 'https://sub.exemplo-org.com.br:8443/x?y=1#z'])('RS-21: aceita "%s"', (entrada) => {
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

// O servidor (LinkValidoValidator, com java.net.URI) recusa estes; o new URL do navegador aceita vários deles (ADR-034: a tela
// espelha a API, que é quem decide)
describe('validarLink igual ao servidor', () => {
  it.each([
    ['https://exemplo_org.com', 'sublinhado no nome do servidor'],
    ['https://exemplo.org/a|b', 'caractere que o java.net.URI recusa'],
    ['https://ação.org.br', 'nome do servidor com acento'],
    ['https://exemplo..org', 'rótulo vazio no nome do servidor'],
    ['https://-exemplo.org', 'rótulo que começa com hífen'],
    ['https://exemplo-.org', 'rótulo que termina com hífen'],
    ['https://exemplo.org/%zz', '% sem dois dígitos hexadecimais'],
    ['https://exemplo.org/%', '% sozinho no fim'],
    ['https://exemplo.org/[x]', 'colchetes no caminho'],
    ['https://exemplo.org/#a#b', 'segundo # no fragmento'],
    ['https://.', 'nome do servidor só com ponto'],
    ['https://exemplo.org/a\\b', 'barra invertida no caminho'],
  ])('RS-21 / LK-2: recusa "%s" (%s), como o servidor', (entrada) => {
    expect(validarLink(entrada)).toBe(INVALIDO);
  });
});

// Quarta rodada do portão da fatia 2: o java.net.URI aceita colchetes na consulta e no fragmento (só o caminho os recusa),
// exige que o último rótulo de um nome com pontos comece com letra e o servidor recusa "@" antes da primeira "/" (LK-4)
describe('validarLink igual ao servidor (quarta rodada)', () => {
  it.each([
    ['https://exemplo.org/busca?filtro[cidade]=pelotas', 'colchetes na consulta'],
    ['https://exemplo.org/#a[1]', 'colchetes no fragmento'],
  ])('RS-21: aceita "%s" (%s), como o servidor', (entrada) => {
    expect(validarLink(entrada)).toBeUndefined();
  });

  it.each([
    ['https://a.1b', 'último rótulo começa com algarismo'],
    ['https://exemplo.1a', 'último rótulo começa com algarismo'],
    ['https://1.2.3', 'só algarismos, sem ser um IPv4 completo'],
    ['https://exemplo.org?x=a@b', '"@" antes da primeira "/" (LK-4)'],
  ])('RS-21 / LK-2, LK-4: recusa "%s" (%s), como o servidor', (entrada) => {
    expect(validarLink(entrada)).toBe(INVALIDO);
  });
});

// Quinta rodada do portão da fatia 2: IPv4 completo como o servidor (code-reviewer) e caracteres de controle fora do nome
// do servidor (security-reviewer): o java.net.URI recusa C0, DEL e C1 também no caminho e na consulta
describe('validarLink igual ao servidor (quinta rodada)', () => {
  it('RS-21: aceita "https://1.2.3.4" (IPv4 completo), como o servidor', () => {
    expect(validarLink('https://1.2.3.4')).toBeUndefined();
  });

  it.each([
    ['https://1.2.3.4.', 'IPv4 com ponto no fim'],
    ['https://999.1.1.1', 'IPv4 com parte acima de 255'],
    ['https://exemplo.org/a\u0001', 'caractere de controle U+0001 no caminho'],
    ['https://exemplo.org/a\u007f', 'caractere de controle U+007F (DEL) no caminho'],
    ['https://exemplo.org/a\u0085', 'caractere de controle U+0085 (C1) no caminho'],
    ['https://exemplo.org/?q=\u0001', 'caractere de controle U+0001 na consulta'],
    ['https://exemplo.org/?q=\u007f', 'caractere de controle U+007F (DEL) na consulta'],
    ['https://exemplo.org/?q=\u0085', 'caractere de controle U+0085 (C1) na consulta'],
  ])('RS-21 / LK-2: recusa "%s" (%s), como o servidor', (entrada) => {
    expect(validarLink(entrada)).toBe(INVALIDO);
  });
});
