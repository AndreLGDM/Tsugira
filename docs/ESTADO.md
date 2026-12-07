# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fases 1 a 7:** mescladas (a Fase 7, verificação, em #42). Backend 2469 testes (98,5 % de linhas
  em service + controller), frontend 2772 testes (99,03 %). Números em [`07-testes.md`](07-testes.md);
  checklist do edital com evidência em [`01-visao.md`](01-visao.md).
- **Fase 8 (entrega): pronta para começar**, branch `feat/fase-8`. Entrega em **2026-12-14**.
- **Repositório:** `AndreLGDM/Tsugira`.

## Fase 8: o que ela precisa

Comando: `/entrega`. Na ordem:

1. **Meta 5.a (decisão do usuário, 2026-12-07, conferida em brasil.un.org):** 10.2, 10.3 e 5.b
   ficam como estão; a 5.a trata de reformas legais (direitos iguais a recursos econômicos, terra,
   propriedade, herança). Em [`01-visao.md`](01-visao.md) (seção "ODS e metas" e item 1 do
   checklist) e no `README.md`, tratar a 5.a **só como contribuição indireta**: "contribui com o
   acesso das mulheres a recursos econômicos por meio de oportunidades de geração de renda", sem
   afirmar que o Tsugira cumpre a meta. Procurar outras menções à 5.a em `docs/` (`graphify query`).
2. Percurso no site publicado ([ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md)): uma
   requisição de data extrema depois do deploy; busca por BPC, Bolsa Família, auxílio e CadÚnico;
   só contas `@example.com`; passos de ADMIN feitos pelo usuário.
3. `/graphify . --update` (reextração dos documentos; ainda não rodou).
4. README de entrega e [`08-entrega.md`](08-entrega.md) completos: roteiro de demonstração e de
   apresentação; vídeo da demonstração no plano B da conta ADMIN (decisão 7 já registrada lá).
5. Tag e release só com a entrega aprovada e o CI verde em `main`.

## Tarefas do usuário, em paralelo

- Selo do Netlify.
- Memória no Northflank.
- Recriar o `tsugira_dev` (passo a passo já enviado).
- Trocar a senha do ADMIN publicado depois da avaliação, pela tela "Meus dados" (FV-9: a variável
  `ADMIN_SENHA` só é lida quando a conta é criada).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Pendências que não bloqueiam: corpo do #42 e [`auditoria-fase-7.md`](auditoria-fase-7.md).
- Skills `security-baseline` e `react-components` editadas só localmente (`.claude/` está no `.gitignore`).
