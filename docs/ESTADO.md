# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-04

## Onde estamos

- **Fase atual:** 5 — Construção. Fatias 1 (#15), 2 (#23), 3 (#24), 4 (#25) e 5 (#26), PR de
  senhas (#21) e PR 4 (#22) mesclados. Os três CRUDs do edital estão operáveis pela interface.
- **Fatia 6 (usuários e indicadores) pronta para começar** na branch `feat/usuarios-e-indicadores`
  (última da Fase 5).
- **CNPJ opcional e selo de conferência:** item da fatia 6 (ADR-039, `docs/cenarios/cnpj.md`), com
  5 perguntas ao usuário na abertura da fatia.
- **Repositório:** `AndreLGDM/tsugira`. A cópia local `backup/fatia-2-gate9` pode ser apagada.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 (meta: 7/12) | fatias 1 a 5 mescladas; falta a 6 |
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
Situação em 3/12: adiantado. A fatia 2 foi mesclada antes do início previsto da Fase 5.

## Decisões do usuário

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

1. Apagar a conta de teste do `ux-reviewer` com o script local (a `V2_2` nova já está no
   `tsugira_dev`).
2. Avaliar a troca da senha do `tsugira_app`: uma mensagem de erro do `ux-reviewer` a mostrou no
   terminal local (não saiu da máquina).
3. Contas de teste da fatia 5 no `tsugira_dev`: rodar o script `apagar-contas-teste-f5.sql` que
   Claude entregou em 2026-12-04, fora do repositório (`joana.ux.f5`, `carlos.ux.f5`, `org.ux.f5`).

## Próximo passo exato

`/feature 6` (usuários e indicadores), na branch `feat/usuarios-e-indicadores`. O que ela precisa:

1. **Primeiro item: IN-5** (decidida em 2026-12-04): a aplicação recusa iniciar com `CONTATO_EMAIL`
   igual a `ADMIN_EMAIL`, com erro claro no log sem mostrar os e-mails (RS-29, teste de
   inicialização; `docs/03-seguranca.md`).
2. **Segundo item: organização REJEITADA** (achado do usuário em 2026-12-04): o ADMIN só aprova ou
   rejeita organização PENDENTE; com outro status o backend responde 409 e a tela não mostra botão.
   O único caminho de volta é a organização corrigir os dados e pedir nova análise (volta a
   PENDENTE). Na lista do ADMIN, as rejeitadas ficam só para consulta, com "Rejeitada em
   dd/mm/aaaa. Motivo: ...", sem ações. Requisito, diagrama e testes atualizados na fatia.
3. Usuários e indicadores (RF da fatia 6 em `docs/02-requisitos.md`), com esqueci minha senha, o
   RF-05 com confirmação, a página "Como funciona", a exclusão de conta (RF-27) e o CNPJ opcional
   do ADR-039 (as 5 perguntas de `docs/cenarios/cnpj.md` vão na abertura, com os cenários).
4. Ao fim da fatia: reextração dos documentos no grafo (`/graphify . --update`).

Meta: fatia 6 até 07/12; publicação em 08/12 (ADR-037).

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
- Deixados para a fatia que precisar: tratamento de `HandlerMethodValidationException` e a rota `*`.
- Uma sessão antiga pode ter o PATH sem `gh` e sem `mysql`. Nesse caso, usar o caminho completo.
- **`ux-reviewer` em todo `/gate`:** comparar com NBR 17225, NBR 17060, eMAG e gov.br, depois WCAG, depois NN/g e Baymard (sem GOV.UK; decisão de 2026-12-03) e preencher pelo Playwright
  o formulário inteiro, primeiro errado e depois certo. Safari e iPhone não foram testados.
