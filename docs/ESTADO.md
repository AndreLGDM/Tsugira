# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fases 1 a 7:** mescladas (a Fase 7, verificação, em #42). Números em [`07-testes.md`](07-testes.md);
  checklist do edital com evidência em [`01-visao.md`](01-visao.md).
- **Fase 8 (entrega): PR aberto na branch `feat/fase-8`, aguardando a aprovação do usuário.** Entrega
  em **2026-12-14**. **Repositório:** `AndreLGDM/Tsugira`.

## O que a Fase 8 entregou

- Meta 5.a só como contribuição indireta ([`01-visao.md`](01-visao.md#ods-e-metas) e README).
- Percurso no site publicado (ADR-046): a requisição FV-11 deu 400 em `campos.dataNascimento`; as
  buscas por BPC, Bolsa Família, auxílio e CadÚnico mostram o aviso fixo do F7-3; cadastro, entrada,
  inscrição e exclusão de uma conta `@example.com` pela tela.
- Cabeçalho do visitante: "Entrar" e "Criar conta" sem marca visual de página atual (só
  `aria-current`) e 20 px entre os dois (CA-22 de RNF-10, decisão do usuário).
- README de entrega, [`08-entrega.md`](08-entrega.md) com os roteiros e o vídeo do plano B do ADMIN
  ([`video/plano-b-admin.mp4`](video/plano-b-admin.mp4)).
- Grafo reextraído (5664 → 5725 nós). `02-requisitos.md`, `03-seguranca.md`, `classes.md` e
  `06-rastreabilidade.md` são grandes demais para um extrator: mantêm os nós anteriores e voltam
  no próximo `--update`. As capturas e o vídeo não foram reextraídos.

## Depois do merge

1. Tag `v1.0.0` e release, só com o CI verde em `main` (`docs-release`).
2. O deploy leva o cabeçalho novo ao site; as capturas `entrega-*` do README são anteriores a ele.

## Tarefas do usuário

- **F7-14 continua aberto:** o Netlify injeta no site publicado o iframe "Powered by Netlify"
  (`/.netlify/scripts/hud?variant=public`, `data-account-tier="free"`), que recebe o Tab depois do
  último link do rodapé, sem foco visível. Decidir o que fazer ([`cenarios/fase-7.md`](cenarios/fase-7.md)).
- **Conta órfã no site publicado:** `percurso.fase8@example.com` (cidadã de teste, sem inscrição)
  ficou sem a senha; desativá-la como ADMIN em "Usuários".
- Memória no Northflank; recriar o `tsugira_dev`; trocar a senha do ADMIN publicado depois da
  avaliação, por "Meus dados" (FV-9).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).
