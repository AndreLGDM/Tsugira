// Gera, uma única vez, a lista de municípios do IBGE versionada no repositório (ADR-045, RS-57):
// a migração Flyway com a tabela `municipio` e os 27 arquivos estáticos do frontend, um por UF.
// A aplicação nunca chama o IBGE; rodar de novo só faz sentido com uma migração nova.
// Uso: node scripts/gerar-municipios.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGEM = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado';
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIGRACAO = join(raiz, 'backend/src/main/resources/db/migration/V5__municipios_do_ibge.sql');
const PASTA_FRONTEND = join(raiz, 'frontend/public/municipios');

const resposta = await fetch(ORIGEM);
if (!resposta.ok) throw new Error(`IBGE respondeu ${resposta.status}`);
const bruto = Buffer.from(await resposta.arrayBuffer());
const sha256 = createHash('sha256').update(bruto).digest('hex');

const municipios = JSON.parse(bruto.toString('utf8')).map((m) => ({
  codigo: m['municipio-id'],
  nome: m['municipio-nome'],
  uf: m['UF-sigla'],
  ufCodigo: m['UF-id'],
}));

// Código IBGE de cada UF, tabela fixa (a mesma do MunicipioRepositoryTest): a resposta do IBGE não é confiável para isso (RS-57).
const CODIGO_DA_UF = {
  RO: 11, AC: 12, AM: 13, RR: 14, PA: 15, AP: 16, TO: 17, MA: 21, PI: 22, CE: 23, RN: 24, PB: 25, PE: 26, AL: 27,
  SE: 28, BA: 29, MG: 31, ES: 32, RJ: 33, SP: 35, PR: 41, SC: 42, RS: 43, MS: 50, MT: 51, GO: 52, DF: 53,
};

// Conferências mínimas; a conferência completa é o teste de estrutura do backend (RS-57).
const chave = (nome) => nome.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase();
const vistos = new Set();
for (const m of municipios) {
  if (!Object.hasOwn(CODIGO_DA_UF, m.uf) || m.ufCodigo !== CODIGO_DA_UF[m.uf]) {
    throw new Error(`UF ou código da UF fora da tabela fixa: ${m.codigo}`);
  }
  if (!/^\d{7}$/.test(String(m.codigo)) || !String(m.codigo).startsWith(String(CODIGO_DA_UF[m.uf]))) {
    throw new Error(`código fora do formato: ${m.codigo}`);
  }
  if (!/^[\p{L}' -]{2,80}$/u.test(m.nome)) throw new Error(`nome fora do formato: ${m.codigo}`);
  const k = `${m.uf}:${chave(m.nome)}`;
  if (vistos.has(k)) throw new Error(`chave repetida na UF: ${k}`);
  vistos.add(k);
}
const ufs = [...new Set(municipios.map((m) => m.uf))].sort();
if (ufs.length !== 27) throw new Error(`esperadas 27 UFs, vieram ${ufs.length}`);

const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');
const data = new Date().toISOString().slice(0, 10);
const sql = [
  `-- Municipios do IBGE (ADR-045, RS-57). Gerado por scripts/gerar-municipios.mjs; nao editar a mao.`,
  `-- Origem: ${ORIGEM}`,
  `-- Baixado em ${data}; SHA-256 da resposta: ${sha256}; ${municipios.length} municipios.`,
  `CREATE TABLE municipio (`,
  `    codigo INT          NOT NULL PRIMARY KEY,`,
  `    uf     CHAR(2)      NOT NULL,`,
  `    nome   VARCHAR(80)  NOT NULL,`,
  `    INDEX idx_municipio_uf (uf)`,
  `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;`,
  ``,
  `INSERT INTO municipio (codigo, uf, nome) VALUES`,
  [...municipios]
    .sort((a, b) => a.codigo - b.codigo)
    .map((m) => `(${m.codigo}, '${m.uf}', '${m.nome.replace(/'/g, "''")}')`)
    .join(',\n') + ';',
  ``,
].join('\n');
writeFileSync(MIGRACAO, sql, 'utf8');

mkdirSync(PASTA_FRONTEND, { recursive: true });
for (const uf of ufs) {
  const lista = municipios
    .filter((m) => m.uf === uf)
    .sort(porNome)
    .map(({ codigo, nome }) => ({ codigo, nome }));
  writeFileSync(join(PASTA_FRONTEND, `${uf}.json`), JSON.stringify(lista) + '\n', 'utf8');
}

console.log(`Origem: ${ORIGEM}\nData: ${data}\nSHA-256: ${sha256}\nMunicípios: ${municipios.length}`);
