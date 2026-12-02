# ADR-002 — MySQL instalado no Windows, sem Docker

**Situação:** decidida pelo usuário na Fase 0 (2026-12-01).

**Contexto.** A especificação previa MySQL 8 via Docker Compose e Testcontainers. Nesta máquina o
Docker Desktop nunca chegou a iniciar o motor: toda tentativa falha com
`HCS_E_HYPERV_NOT_INSTALLED` (o WSL não consegue criar a máquina virtual). Corrigir isso exige
mexer em recursos do Windows, com administrador e reinicialização.

**Decisão.** MySQL 8 instalado direto no Windows, com os schemas `tsugira_dev` e `tsugira_test`. A
versão instalada em 2026-12-01 é a **8.4.9** (série LTS 8.4; serviço `MySQL84`, porta 3306). O
usuário executa `db/criar-banco.sql`, que cria os schemas e o usuário `tsugira_app` com permissão só
neles; a aplicação nunca conecta como `root`, cuja senha nunca é pedida nem gravada. Os testes de
repositório rodam contra `tsugira_test`, recriado pelo Flyway antes da suíte; no CI, MySQL 8 em
`services:`. Conexão só pelo `.env`: `DB_URL`, `DB_TEST_URL`, `DB_USER`, `DB_PASSWORD`.

**Alternativas.** Consertar o Docker: exige administrador e reinicialização. H2 em memória nos
testes: descartado, porque o edital exige MySQL e o H2 não reproduz o comportamento dele.

**Consequência.** Subir o sistema são três passos: executar `db/criar-banco.sql`, subir o backend,
subir o frontend. Quem clonar precisa do MySQL 8; a falha de conexão tem de ser dita com clareza.
