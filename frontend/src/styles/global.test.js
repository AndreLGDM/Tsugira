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
});
