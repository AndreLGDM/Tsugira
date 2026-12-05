import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// RS-54 (publicação de teste; implantação em 05-arquitetura.md): o netlify.toml fica na raiz do repositório. Lido como texto,
// sem dependência nova: as tabelas [[redirects]] e [[headers]] (com [headers.values]) e pares chave = "valor".
// no ambiente jsdom o import.meta.url não é file:, então o caminho parte da pasta do Vitest (frontend/, a do vite.config.js)
const CAMINHO = resolve(import.meta.dirname ?? process.cwd(), import.meta.dirname ? '../..' : '..', 'netlify.toml');

function lerToml() {
  if (!existsSync(CAMINHO)) throw new Error(`RS-54: o netlify.toml não existe na raiz do repositório (${CAMINHO}).`);
  const tabelas = [];
  let atual = null;
  let alvo = null;
  const linhas = readFileSync(CAMINHO, 'utf8').split(/\r?\n/);
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i].trim();
    if (!linha || linha.startsWith('#')) continue;
    const tabela = linha.match(/^\[\[\s*([\w.]+)\s*\]\]$/);
    if (tabela) {
      atual = { tipo: tabela[1], campos: {}, valores: {} };
      alvo = atual.campos;
      tabelas.push(atual);
      continue;
    }
    if (/^\[\s*headers\.values\s*\]$/.test(linha) && atual) {
      alvo = atual.valores;
      continue;
    }
    const par = linha.match(/^("?)([\w.-]+)\1\s*=\s*(.*)$/);
    if (!par || !alvo) continue;
    let valor = par[3];
    const triplo = valor.match(/^("""|''')/);
    if (triplo) {
      // string de várias linhas: junta até o fechamento, com as quebras viradas espaço
      let texto = valor.slice(3);
      while (!texto.includes(triplo[1]) && i + 1 < linhas.length) texto += ` ${linhas[++i].trim()}`;
      valor = texto.slice(0, texto.indexOf(triplo[1])).replace(/\\\s*/g, ' ');
    } else if (/^["']/.test(valor)) {
      valor = valor.slice(1, valor.indexOf(valor[0], 1));
    } else {
      valor = valor.replace(/\s+#.*$/, '').trim();
    }
    alvo[par[2]] = valor.replace(/\s+/g, ' ').trim();
  }
  return tabelas;
}

const redirecionamentos = () => lerToml().filter((t) => t.tipo === 'redirects').map((t) => t.campos);
const cabecalhosDe = (caminho) => {
  const bloco = lerToml().find((t) => t.tipo === 'headers' && t.campos.for === caminho);
  return bloco ? bloco.valores : {};
};

describe('netlify.toml (RS-54)', () => {
  it('RS-54: o netlify.toml envia os cabeçalhos de segurança em todo caminho', () => {
    const cabecalhos = cabecalhosDe('/*');

    expect(cabecalhos['X-Frame-Options']).toBe('DENY');
    expect(cabecalhos['X-Content-Type-Options']).toBe('nosniff');
    expect(cabecalhos['Referrer-Policy']).toBe('no-referrer');
    const csp = cabecalhos['Content-Security-Policy'];
    expect(csp, 'falta Content-Security-Policy para /*').toBeTruthy();

    const diretivas = Object.fromEntries(
      csp
        .split(';')
        .map((d) => d.trim().split(/\s+/))
        .filter(([nome]) => nome)
        .map(([nome, ...fontes]) => [nome, fontes]),
    );
    const minimas = {
      'default-src': "'self'",
      'script-src': "'self'",
      'connect-src': "'self'",
      'object-src': "'none'",
      'base-uri': "'self'",
      'form-action': "'self'",
      'frame-ancestors': "'none'",
    };
    for (const [nome, fonte] of Object.entries(minimas)) {
      expect(diretivas[nome], `a CSP não tem ${nome} ${fonte}`).toContain(fonte);
    }
    for (const [nome, fontes] of Object.entries(diretivas)) {
      for (const fonte of fontes) {
        expect(fonte, `${nome} tem "*"`).not.toContain('*');
        expect(fonte, `${nome} tem 'unsafe-eval'`).not.toBe("'unsafe-eval'");
        // só palavras-chave entre aspas; data: só em img-src; nada de esquema solto nem servidor de outro site
        const permitida = fonte.startsWith("'") || (fonte === 'data:' && nome === 'img-src');
        expect(permitida, `${nome} tem a fonte ${fonte}`).toBe(true);
        if (fonte === "'unsafe-inline'") expect(nome, "'unsafe-inline' fora de style-src").toBe('style-src');
      }
    }
    expect(diretivas['script-src']).not.toContain("'unsafe-inline'");
  });

  it('RS-54: a regra de /api/* vem antes do retorno para index.html e é a única que repassa', () => {
    const regras = redirecionamentos();
    const api = regras.findIndex((r) => r.from === '/api/*');
    const pagina = regras.findIndex((r) => r.from === '/*');

    expect(api, 'falta a regra de /api/*').toBeGreaterThanOrEqual(0);
    expect(pagina, 'falta a regra de /*').toBeGreaterThanOrEqual(0);
    expect(api).toBeLessThan(pagina);

    expect(regras[api].to).toMatch(/^https:\/\/[^/\s]+\/api\/:splat$/);
    expect(regras[api].status).toBe('200');
    expect(regras[pagina].to).toBe('/index.html');
    expect(regras[pagina].status).toBe('200');

    const paraFora = regras.filter((r) => /^(https?:)?\/\//i.test(r.to ?? ''));
    expect(paraFora).toEqual([regras[api]]);
  });
});
