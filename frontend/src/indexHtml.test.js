import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// RF-28 / CA-1, RNF-10 / CA-14 (decisão do usuário, 2026-12-05): o index.html já traz <title>Tsugira</title>, que vale antes de
// o React carregar. Lido como texto, no padrão do netlify.test.js: no jsdom o import.meta.url não é file:, então o caminho
// parte da pasta do Vitest (frontend/, a do vite.config.js)
const CAMINHO = resolve(import.meta.dirname ?? process.cwd(), import.meta.dirname ? '..' : '.', 'index.html');

describe('index.html, título da aba antes do React (RF-28 / CA-1, RNF-10 / CA-14)', () => {
  it('RF-28 / CA-1, RNF-10 / CA-14: o <head> tem um só <title>, exatamente "Tsugira"', () => {
    const head = readFileSync(CAMINHO, 'utf8').match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '';

    expect([...head.matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((t) => t[1])).toEqual(['Tsugira']);
  });
});
