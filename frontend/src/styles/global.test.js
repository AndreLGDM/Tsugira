// @vitest-environment node
// lê o texto do CSS: o jsdom não calcula a media query, e o Vitest entrega CSS importado vazio
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./global.css', import.meta.url), 'utf8');

// devolve o corpo do bloco que começa no primeiro "{" depois de inicio, contando as chaves
function bloco(texto, inicio) {
  const abre = texto.indexOf('{', inicio);
  let nivel = 0;
  for (let i = abre; i < texto.length; i++) {
    if (texto[i] === '{') nivel++;
    if (texto[i] === '}' && --nivel === 0) return texto.slice(abre + 1, i);
  }
  return '';
}

describe('global.css', () => {
  it('RNF-02: com prefers-reduced-motion: reduce, desliga animação e transição de *, *::before e *::after', () => {
    const inicio = css.search(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
    expect(inicio, 'global.css não tem @media (prefers-reduced-motion: reduce)').toBeGreaterThanOrEqual(0);

    const regras = bloco(css, inicio);
    const seletores = regras.slice(0, regras.indexOf('{')).split(',').map((s) => s.trim());
    expect(seletores).toEqual(expect.arrayContaining(['*', '*::before', '*::after']));

    const declaracoes = bloco(regras, 0);
    expect(declaracoes).toMatch(/animation\s*:\s*none\b/);
    expect(declaracoes).toMatch(/transition\s*:\s*none\b/);
  });

  // ajustes de interface: o foco que o código move para o título (RNF-10 / CA-4) não desenha contorno; o resto continua com ele
  // (Alert, itens de lista com tabindex -1, Modal e controles). Lê cada regra "seletores { declarações }", inclusive dentro de @media.
  const regras = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, seletores, declaracoes]) => ({
    seletores: seletores.split(',').map((s) => s.replace(/\s+/g, '').replaceAll("'", '"')),
    declaracoes,
  }));
  const semContorno = regras.filter(({ declaracoes }) => /outline\s*:\s*(none|0)\s*(;|$)/.test(declaracoes));

  it.each(['h1', 'h2'])('RNF-02, RNF-10 / CA-4: %s[tabindex="-1"] fica sem contorno também em :focus-visible (foco movido por código)', (titulo) => {
    const seletores = semContorno.flatMap((regra) => regra.seletores);
    expect(seletores, `global.css não tem ${titulo}[tabindex="-1"]:focus-visible com outline: none`).toContain(`${titulo}[tabindex="-1"]:focus-visible`);
  });

  it('RNF-02: a regra sem contorno vale só para os títulos h1 e h2 com tabindex="-1" (Alert, itens de lista, Modal e controles mantêm o contorno)', () => {
    const seletores = semContorno.flatMap((regra) => regra.seletores);
    expect(seletores.length).toBeGreaterThan(0);
    seletores.forEach((seletor) => expect(seletor).toMatch(/^h[12]\[tabindex="-1"\](:focus|:focus-visible)?$/));
  });

  // ajustes de interface (decisão do usuário, 2026-12-05): o "j" da Fraunces destoa; só ele vem da Newsreader, reduzida a U+006A
  it('ajustes de interface: o "j" dos títulos vem da Newsreader reduzida, declarada depois da Fraunces com unicode-range U+006A', () => {
    const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, corpo]) => corpo);
    const fraunces = faces.findIndex((corpo) => /font-family\s*:\s*'Fraunces'/.test(corpo) && !/unicode-range/.test(corpo));
    const j = faces.findIndex((corpo) => /font-family\s*:\s*'Fraunces'/.test(corpo) && /unicode-range\s*:\s*U\+006A\s*;/i.test(corpo));
    expect(j, 'global.css não tem o @font-face do "j" com unicode-range U+006A').toBeGreaterThanOrEqual(0);
    expect(faces[j]).toMatch(/url\('\/fonts\/newsreader-j\.woff'\)/);
    // o navegador procura as faces da última para a primeira: a do "j" precisa vir depois da Fraunces inteira
    expect(j).toBeGreaterThan(fraunces);
    // com descritores diferentes o navegador escolhe uma face só e a Fraunces nunca carrega: o unicode-range só combina faces iguais
    const descritores = (corpo) => [...corpo.matchAll(/(font-weight|font-style)\s*:\s*([^;]+);/g)].map(([, n, v]) => `${n}:${v.trim()}`);
    expect(descritores(faces[j])).toEqual(descritores(faces[fraunces]));
  });

  it('RNF-02: a regra geral de :focus-visible continua com o contorno de 3 px', () => {
    const geral = regras.find(({ seletores }) => seletores.includes(':focus-visible'));
    expect(geral, 'global.css perdeu a regra geral de :focus-visible').toBeDefined();
    expect(geral.declaracoes).toMatch(/outline\s*:\s*3px\s+solid\s/);
  });
});
