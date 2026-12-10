# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-10

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **Depois da tag, todos mesclados:**
  - #44: capturas `entrega-*` com o cabeçalho atual e F7-14 resolvido;
  - #45: painel do Menu no celular distinto do bloco de abertura (RNF-10 / CA-24);
  - #46: link do vídeo de demonstração no README e no [`08-entrega.md`](08-entrega.md);
  - #47: resumo da descrição no cartão, migração `V6` com as descrições novas da demonstração e
    P-26 ([cenários](cenarios/descricao-no-cartao.md)).
- **A `V6` já rodou no site publicado** (conferido em 2026-12-08 pelo Playwright).
- **Congelamento de código em 2026-12-11:** depois dessa data, só documentação.
- **Release `v1.1.0` publicada em 2026-12-10**, com as notas de
  [`notas-da-release-v1.1.0.md`](notas-da-release-v1.1.0.md); #48 (encerramento) mesclado.
- **Fatia atual: repositório público** (branch `docs/repositorio-publico`; pedido dos professores,
  autorizada no congelamento). Só documentação e metadados: licença AGPL-3.0 (`LICENSE`,
  `package.json`, `pom.xml`), README para o público, `SECURITY.md` e uma captura trocada. A
  auditoria do histórico, com gitleaks, não achou segredo.

## Vídeo de demonstração

- **Link:** <https://youtu.be/k5H6Dt8d4wc>, publicado como não listado, com 4 min 36 s, em 4K a
  60 fps, gravado no site publicado. O arquivo fica fora do repositório; o
  [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4) continua como plano B do `ADMIN`.
- **Música de fundo:** a faixa tem reivindicação de direitos autorais no YouTube, sem impacto no
  vídeo hoje.

## Tarefas do usuário até 14/12

- A categoria "Educação financeira" do site publicado virou "Finanças pessoais" no vídeo (decisão
  do usuário); "Gestão financeira do negócio" continua.
- Memória no Northflank.
- Depois do merge, tornar o repositório público e, em Settings, conferir secret scanning e push
  protection e ativar o private vulnerability reporting (o `SECURITY.md` depende dele).

## Depois de 14/12

- **Site e banco:** tirar do ar ou manter o site publicado (Netlify) e o banco (Northflank). A
  decisão é do usuário, na época; mantido, o README ("no ar durante a avaliação") e o RR-31 de
  `03-seguranca.md` precisam ser revistos.
- **Segredos:** com o site fora do ar, apagar o secret group `tsugira-api` do Northflank, revogar a senha de app do Gmail e
  esvaziar "Enviados", pelo roteiro "Ao encerrar a avaliação" de
  [`09-publicacao.md`](09-publicacao.md#ao-encerrar-a-avaliação).
- **Dependabot:** reativar: tirar o `open-pull-requests-limit: 0` de
  [`.github/dependabot.yml`](../.github/dependabot.yml) e atualizar o comentário do arquivo. Os PRs
  automáticos de segurança continuam desligados (a correção entra à mão, `03-seguranca.md`).
- **Conta ADMIN publicada:** trocar a senha e o e-mail juntos, depois da avaliação: primeiro a
  senha por "Meus dados" (FV-9), depois o `ADMIN_EMAIL`, pelo
  [passo 5 do roteiro](09-publicacao.md#5-apagar-admin_senha).
- **`tsugira_dev`:** recriar com a demonstração (`DEMO_ATIVA=true`).
- **Música do vídeo:** se o detentor mudar a política no YouTube, trocar a faixa só no áudio, sem
  mexer na imagem.

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Pendências da descrição no cartão: no corpo do #47.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- Pasta local `music/` (faixa do vídeo) não rastreada; não entra no repositório.
- `02-requisitos.md`, `03-seguranca.md`, `classes.md` e `06-rastreabilidade.md` mantêm no grafo os
  nós anteriores à Fase 8 (grandes demais para um extrator).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).
