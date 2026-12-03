# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-03

## Onde estamos

- **Fase atual:** 5 — Construção. Fatia 1 (#15), PR de senhas (#21) e PR 4 (base de usabilidade)
  mesclados.
- **Fatia 2 concluída** (organizações, aprovação com registro para auditoria e histórico de
  decisões; branch `feat/organizacoes`). O `/gate` das rodadas 9 e 10 terminou verde, e o PR está
  aberto, esperando a revisão e o merge do usuário. Backend: 533 testes (`service` 98,6 %,
  `controller` 96,6 %). Frontend: 1159 testes (99,34 % de linhas).
- **Histórico da branch reescrito antes do push** para manter a ordem TDD; o conteúdo final é
  idêntico ao da cópia local `backup/fatia-2-gate9`, que pode ser apagada depois do merge.
- **Repositório:** `AndreLGDM/tsugira`.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 (meta: 7/12) | fatias 1 e 2 entregues; faltam as fatias 3 a 6 |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Meta do usuário (2026-12-03):** fatias 3 a 6 prontas até **07/12** e publicação (Netlify +
Northflank, ADR-037) em **08/12**.

**Modo de trabalho (2026-12-03):**
- **Por fatia:** cenários e resumo do plano, uma única aprovação do usuário, construção sem
  perguntas, `/gate` e PR.
- **No `/gate`:** cada revisor lista tudo na primeira rodada, e as correções vão num lote só.
- **Depois do contrato:** `test-writer`, `backend-dev` e `frontend-dev` trabalham em paralelo.
- **Critério obrigatório de tela:** a skill `criterios-do-andre`.

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 3/12: adiantado. A fatia 2 ficou pronta, com o PR aberto, antes do início previsto da Fase 5.

## Entregue na fatia 2

- Cadastro de organização, com o link completado com `https://` (RF-03, ADR-034). "Minha
  organização" (RF-07) e a aprovação e rejeição pelo `ADMIN`, com motivo (RF-08). A lista da
  administração vira tabela a partir de 768 px e cartões abaixo disso.
- Título "Nome · Tsugira" em cada tela, com "Erro:" na frente quando há erro. O `Toast` mostra o
  sucesso passageiro. "Entre para ver esta página." aparece no login. "Conta criada" some quando há
  erro no login (RF-04 / CA-11).
- **RF-04 / CA-12** (decisão do usuário): quando a saída falha, a pessoa continua logada e vê "Não
  foi possível sair agora. Verifique sua conexão e tente de novo.", com "Tentar de novo".
- O foco vai ao campo E-mail depois que a sessão expira. A aba ganhou ícone (favicon). O ícone dos
  avisos fica numa coluna ao lado do texto e nunca sozinho numa linha.

## Decisões do usuário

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

## Perguntas em aberto para o usuário

- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU.
- Estão no corpo do PR da fatia 2 (aviso de privacidade, `Table`, conta de teste, RR-23, CN-7 e o banco do Northflank):
  - o texto do aviso de privacidade para organizações;
  - se o filtro padrão da administração deve ser "Pendente";
  - se o `Table` sai das listas de componentes;
  - apagar a conta de teste `ux.revisor.1796277894@exemplo.com`.

## Próximo passo exato

1. O usuário revisa e mescla o PR da fatia 2.
2. Depois, `/clear`, `/retomar` e `/feature` da fatia 3 (oportunidades). No início da fatia 3, rodar
   `/graphify . --update` para reextrair os documentos (o cache semântico foi invalidado; o grafo de
   código está atualizado).
3. Metas: fatias 3 a 6 até 07/12 e publicação em 08/12 (ADR-037).

## Bloqueios

Nenhum.

## Pendências técnicas conhecidas

- **Sugestões do `/gate` da fatia 2 que não foram feitas** (estão no corpo do PR):
  - a mensagem de saída é a mesma para falha de rede e erro 500, e diz "conexão" onde o resto da
    tela diz "internet";
  - não há caminho de ajuda quando a saída continua falhando;
  - o `disabled` do `Button` tira o foco enquanto carrega;
  - o favicon existe só em SVG;
  - o efeito `refazendo` está duplicado em duas páginas;
  - a tela recusa IPv6 e portas acima de 65535, o que é mais rígido que a API.
- Deixados para a fatia que precisar: tratamento de `HandlerMethodValidationException` e a rota `*`.
- Uma sessão antiga pode ter o PATH sem `gh` e sem `mysql`. Nesse caso, usar o caminho completo.
- **`ux-reviewer` em todo `/gate`:** comparar com NBR 17225, NBR 17060, eMAG e gov.br, depois WCAG, depois NN/g e Baymard (sem GOV.UK; decisão de 2026-12-03) e preencher pelo Playwright
  o formulário inteiro, primeiro errado e depois certo. Safari e iPhone não foram testados.
