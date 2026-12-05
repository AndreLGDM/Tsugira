# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-05

## Onde estamos

- **Fase atual:** 5 — Construção. Fatias 1 a 5 mescladas (#15, #23, #24, #25, #26), com os PRs
  de senhas (#21) e 4 (#22). Os três CRUDs do edital estão operáveis pela interface.
- **Fatia 6 (usuários e indicadores, última da Fase 5): PR aberto**, branch
  `feat/usuarios-e-indicadores`, com `/gate` verde (duas rodadas), teste no navegador sem defeito
  e CI verde. Aguarda o merge do usuário.
- **Repositório:** `AndreLGDM/tsugira`. A cópia local `backup/fatia-2-gate9` pode ser apagada.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 (meta: 7/12) | fatias 1 a 5 mescladas; PR da 6 aberto em 5/12 |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Meta do usuário (2026-12-03):** fatias 4 a 6 prontas até **07/12** e publicação (Netlify +
Northflank, ADR-037) em **08/12**; se a 6 fechar antes, publicação de teste.

**Modo de trabalho (2026-12-03):**
- **Ciclo:** `/gate` verde, teste no navegador sem defeito e CI verde nos três jobs → mensagem
  curta ao usuário. Merge é dele. Ao "mergeado" (2026-12-04): `main` atualizada,
  `scripts/limpar-servidores.ps1`, branch apagada, branch da próxima fatia com este arquivo
  reescrito, e a resposta é só "pronto para /clear"; a próxima fatia começa na conversa nova pelo
  `/retomar`, que chama o `/feature` sem perguntar. O usuário só é chamado por regra de negócio ou
  segurança não coberta, ou por senha.
- **Por fatia:** cenários e resumo do plano, uma única aprovação do usuário, construção sem
  perguntas, `/gate` e PR.
- **No `/gate`:** cada revisor lista tudo na primeira rodada, e as correções vão num lote só.
- **Depois do contrato:** `test-writer`, `backend-dev` e `frontend-dev` trabalham em paralelo.
- **Critério obrigatório de tela:** a skill `criterios-do-andre`.
- **Teste no navegador antes do PR é de Claude** (desde a fatia 3): Playwright MCP em 360 e
  1280 px, fluxos novos de ponta a ponta, resumo e capturas no PR (passo 1a do `/gate`).
- **Grafo:** só `graphify update .` em cada fatia; a reextração dos documentos fica para o fim da
  fatia 6.

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 5/12: adiantado. A fatia 6 chegou ao PR dois dias antes da meta de 7/12.

## Decisões do usuário

- **Fatia 6 (2026-12-04/05):** riscos de `docs/cenarios/fatia-6.md` decididos; "Esqueci minha senha" só com limite por e-mail (ADR-040); CNPJ opcional com selo (ADR-039); arquitetos no Opus enquanto a cota do Fable não voltava (o frontmatter continua `fable`); demonstração em `example.com` convivendo com SMTP e perfil `dev` só com origem local (ADR-041).
- **Fatia 5 (2026-12-04):** trava da edição com cidade e UF confirmada; IN-5 = sim (fatia 6); REJEITADA só volta por nova análise (fatia 6).

- Fases 0 a 4: registradas em `01-visao.md`, `02-requisitos.md`, `03-seguranca.md` e nos ADR-001 a
  ADR-024. Nome Tsugira (ADR-028).
- **`.env`:** o usuário cria e edita; ninguém mais o lê nem o edita.
- **Git:** nunca `reset --hard`, `checkout --` nem `clean` com alterações não commitadas sem
  perguntar; reposicionar branch com `git stash` antes.
- **Ordem da Fase 5:** essenciais, depois importantes, por último o desejável. Nenhum RF é cortado.
- **Mudança só de apresentação** (inclusive um componente novo, como o `Toast`) entra no máximo na
  lista de componentes de `classes.md`, sem diagrama de sequência nem matriz.
- **Sucesso passageiro vai num `Toast`.** Erros e avisos que pedem ação ficam fixos num `Alert`.
- **Publicação, Fase 8 (ADR-037, substitui o ADR-035):** frontend no Netlify com proxy de `/api/*`;
  API e MySQL 8.4 no Northflank (Developer Sandbox, US Central). Dockerfile, `netlify.toml` e perfil
  de produção só em 08/12; nenhum recurso criado sem confirmação; o usuário digita o `.env` no painel.
- Esqueci minha senha (fluxo completo), o RF-05 com confirmação e a página "Como funciona": fatia 6.
  Paginação e filtro de cidade: fatia 4. Próximo passo depois da inscrição: fatia 5.
- Fase 6: S5 (colar uma data em outro formato) e o resumo de erros no topo dos formulários.
- **Respostas ao PR #23 (2026-12-03):** o aviso de privacidade da organização fala dos dados da
  organização e do responsável, para análise e publicação (texto no RS-31); o `Table` sai das
  listas; a conta de teste do `ux-reviewer` pode ser apagada.

## Perguntas em aberto para o usuário


- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU.

## Pendências do usuário

1. Acrescentar `CONTATO_EMAIL` ao `.env`: fora do perfil `dev`, o backend não inicia sem ela (RS-29).
2. Aceitar ou não os riscos residuais RR-27 (b) e RR-28, em `docs/03-seguranca.md`.
3. Demonstração antiga no `tsugira_dev` (e-mails `@exemplo.org`): a próxima subida com
   `DEMO_ATIVA=true` carrega a nova (`@example.com`) ao lado dela; apagar a antiga ou recriar o schema.
4. Contas de teste no `tsugira_dev` das fatias anteriores (`ux-reviewer` e fatia 5), com os scripts já
   entregues; avaliar a troca da senha do `tsugira_app` (item da fatia 2).

## Próximo passo exato

Merge do PR da fatia 6 pelo usuário. Depois, a rotina pós-merge e a **Fase 6 — Integração** (10/12):
S5 (colar data em outro formato), resumo de erros no topo dos formulários e as pendências técnicas
abaixo que couberem. Publicação de teste (Netlify + Northflank, ADR-037) em 08/12, tentando SMTP do
Gmail do `CONTATO_EMAIL` com senha de app (conferir a porta 587 no Northflank).

## Bloqueios

Nenhum.

## Pendências técnicas conhecidas

- **Sugestões do `/gate` da fatia 2 que não foram feitas** (estão no corpo do PR #23):
  - a mensagem de saída é a mesma para falha de rede e erro 500, e diz "conexão" onde o resto da
    tela diz "internet";
  - não há caminho de ajuda quando a saída continua falhando;
  - o `disabled` do `Button` tira o foco enquanto carrega;
  - o favicon existe só em SVG;
  - o efeito `refazendo` está duplicado em duas páginas;
  - a tela recusa IPv6 e portas acima de 65535, o que é mais rígido que a API.
- **Da fatia 3** (lista completa no corpo do PR): normalização de nome para organização e
  oportunidade (fatia 4); registro de remover oportunidade e desativar usuário (fatias 4 e 6);
  rejeição de organização no padrão destrutivo (fatia 4); teto de 100 categorias (Fase 6, se sobrar
  prazo).
- **Da fatia 4** (lista completa no corpo do PR): `@NotBlank` aceita só U+00A0 nos DTOs das
  fatias 2 e 3; `MinhasOportunidadesPage` e `AdminOrganizacoesPage` sem `preventScrollReset` na
  paginação; volta da busca perde a rolagem; destaque do botão principal da página inicial;
  `marcarRemovidasPorOrganizacaoId` passa por cima do `@Version` (fatia 6).
- **Da fatia 5** (lista completa no corpo do PR): rótulo do campo com erro sai do topo a 360 px;
  foco no `body` enquanto a janela de confirmação envia (o `Button` desativa); aviso de saída que
  falhou continua no cabeçalho depois de outra pessoa entrar; contagem de pendentes no cartão de
  Minhas oportunidades e "N inscrições, M aceitas" na janela de remoção (Fase 6); 409 de inscrição
  repetida e de vagas trazem da API o texto antigo, que a tela troca; `deleteByUsuarioId` no meio
  de um aceite (fatia 6).
- **Da fatia 6** (lista completa no corpo do PR): busca na lista de usuários (#27); nova análise sem
  mudança (#28); "já analisada" e "dados mudaram" na mesma corrida de versão; `\s` do JavaScript mais
  largo que o do Java no CNPJ; SMTP_USER/SMTP_PASSWORD vazios com SMTP_HOST; login com dois avisos
  depois da recusa; saturação da tabela do limite por volume (RR-3); textos de documentação apontados
  pelo `contract-guardian` (ordem do teto de 254 no UC-36, RS-37 sem o apagamento ao desativar).
- Deixados para a fatia que precisar: tratamento de `HandlerMethodValidationException` e a rota `*`.
- Uma sessão antiga pode ter o PATH sem `gh` e sem `mysql`. Nesse caso, usar o caminho completo.
- **`ux-reviewer` em todo `/gate`:** comparar com NBR 17225, NBR 17060, eMAG e gov.br, depois WCAG, depois NN/g e Baymard (sem GOV.UK; decisão de 2026-12-03) e preencher pelo Playwright
  o formulário inteiro, primeiro errado e depois certo. Safari e iPhone não foram testados.
