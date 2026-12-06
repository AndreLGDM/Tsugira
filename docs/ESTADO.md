# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-05

## Onde estamos

- **Fase atual:** 5 — Construção **concluída**: fatias 1 a 6 mescladas (#15, #23, #24, #25, #26,
  #27), com os PRs de senhas (#21), 4 (#22) e de ajustes de interface (#28). Os três CRUDs do edital estão operáveis pela interface.
- **Etapa atual:** publicação de teste no ar (#29 e #35 mesclados); próxima, a busca ampliada, na
  branch `feat/busca-ampliada`.
- **Repositório:** `AndreLGDM/Tsugira` (o GitHub redireciona o nome antigo em minúsculas). A cópia local `backup/fatia-2-gate9` pode ser apagada.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 (meta: 7/12) | fatias 1 a 6 mescladas (a 6 em 5/12) |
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
Situação em 5/12: adiantado. A Fase 5 terminou dois dias antes da meta de 7/12.

## Decisões do usuário

- **Publicação de teste (2026-12-05):** riscos e decisões em `docs/cenarios/publicacao-de-teste.md`
  (5, 6, 8 e 9 como recomendado; 7 com `ADMIN_EMAIL` dedicado e `ADMIN_SENHA` exclusiva; a caixa de
  envio é um Gmail só para enviar, não o do `CONTATO_EMAIL`). ADMIN único ativo ao iniciar (RS-55,
  ADR-042; PT-7 e PT-8 decididos pela opção mais segura). Título da aba: página inicial só
  "Tsugira", `<title>` no `index.html`, nunca o prefixo "Erro: ". **Escopo deste PR:** publicação
  de teste, correção do bootstrap do ADMIN, ajustes pequenos (rótulo "Pessoas moradoras de
  periferia", zero sem corte, título da aba, botão do cabeçalho) e, já prontos e mantidos aqui por
  decisão do usuário, a lista de usuários com filtros/busca/paginação e a busca por texto em título
  e descrição.
- **Ajustes de interface (2026-12-05):** riscos e decisões em `docs/cenarios/ajustes-de-interface.md` ("Sair" como último item de "Minha conta"; "Buscar oportunidades" sai do topo e do ☰ só na página inicial; senha nas decisões do ADMIN reavaliada na Fase 6). Pedidos extras no mesmo PR: lupa e contorno dourado em "Buscar oportunidades", "Sair" como item comum com ícone, e o "j" dos títulos vindo da Newsreader reduzida a U+006A (a Fraunces e a marca continuam). Antes do merge: busca no topo só para visitante e `CIDADAO` e fora das telas de acesso; "onde estou" discreto, sem sublinhado dourado na navegação; aviso de sessão expirada informativo, com texto novo; cartões sem o fio animado; traço do título na largura do texto.
- **Depois do #27 (2026-12-05):** RR-27 (b) e RR-28 aceitos; a exclusão da conta de qualquer organização apaga o CNPJ da organização e de todas as decisões (RS-52; a cópia fica enquanto a conta existe, por causa do selo); arquitetos no Opus de novo enquanto a cota do Fable não voltava. Próximas etapas, nesta ordem: ajustes de interface, publicação de teste (Fase 8 adiantada), Fase 6.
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
  de produção na publicação de teste, logo depois dos ajustes de interface (decisão de 2026-12-05);
  nenhum recurso criado no Northflank nem no Netlify sem confirmação; o usuário digita as variáveis
  no painel.
- Esqueci minha senha (fluxo completo), o RF-05 com confirmação e a página "Como funciona": fatia 6.
  Paginação e filtro de cidade: fatia 4. Próximo passo depois da inscrição: fatia 5.
- Fase 6: S5 (colar uma data em outro formato) e o resumo de erros no topo dos formulários.
- **Fase 7 (pedido do usuário, 2026-12-05):** no topo, a página atual é indicada só pela cor (WCAG
  1.4.1); avaliar um segundo sinal discreto, mantendo a marcação sem sublinhado.
- **Respostas ao PR #23 (2026-12-03):** o aviso de privacidade da organização fala dos dados da
  organização e do responsável, para análise e publicação (texto no RS-31); o `Table` sai das
  listas; a conta de teste do `ux-reviewer` pode ser apagada.

## Perguntas em aberto para o usuário


- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU.

## Pendências do usuário

1. Demonstração antiga no `tsugira_dev` (e-mails `@exemplo.org`): a próxima subida com
   `DEMO_ATIVA=true` carrega a nova (`@example.com`) ao lado dela; apagar a antiga ou recriar o schema.
   Organizações que excluíram a conta antes da regra do RS-52 ainda têm o CNPJ (sem migração; só local).
2. Contas de teste no `tsugira_dev` das fatias anteriores e as `ajustes.cidada.teste@example.com` e `ajustes.retorno.teste@example.com` (ajustes de interface) (`ux-reviewer` e fatia 5), com os scripts já
   entregues; avaliar a troca da senha do `tsugira_app` (item da fatia 2).

## Próximo passo exato

Nesta ordem:
1. **Publicação de teste: concluída em 2026-12-05** (`docs/09-publicacao.md`, ADR-043): site em
   <https://tsugira.netlify.app>, API no Northflank (`c8c8e78`); `ADMIN` único, e-mail pela 587,
   `ADMIN_SENHA` apagada, `SHOW GRANTS` sem privilégio global, "Enviados" esvaziado. Restam no
   roteiro: memória do serviço no painel e o percurso no navegador do site publicado, este depois
   do PR abaixo (o aviso de demonstração muda).
2. **PR logo depois da publicação: busca ampliada** (pedido do usuário, 2026-12-05, depois de testar):
   - "O que você procura?" procura em tudo: título, descrição, cidade, nome da categoria e público
     prioritário (rótulos de tela mapeados no backend para os códigos, sem acento nem maiúscula);
     placeholder "Ex.: informática, Recife, mulheres";
   - sai o campo Cidade (e a sugestão de cidades da busca); ficam Categoria e Público, combinados
     por E; o atalho "Oportunidades para mulheres" continua no filtro de público;
   - "Buscar" e "Limpar filtros" lado a lado logo abaixo dos campos; "Limpar filtros" só com filtro;
     a lista vazia só com texto, sem botão: "Nenhuma oportunidade encontrada. Tente palavras como
     curso, documento, Recife ou mulheres.";
   - dicionário de sinônimos revisável no backend (arquivo próprio, com teste) para públicos e
     categorias, por prefixo, sem acento nem maiúscula; a tela mostra só o nome oficial; o
     `product-analyst` revisa a lista com linguagem respeitosa;
   - várias palavras (proposta, a confirmar no plano): expressões de várias palavras primeiro, depois
     cada palavra (sem as de ligação) tem de casar com algum campo, até 5 palavras;
   - entram aí os 2 achados do `ux-reviewer` na busca por texto atual (validar ao sair do campo;
     mensagem sem "caracteres" e com o que fazer, e dica no campo) e o `aria-current` de "Buscar
     oportunidades" no detalhe.
   - **Aviso de demonstração (revê a decisão 6, 2026-12-05):** sai a faixa fixa do topo (empurra o
     conteúdo); com `DEMO_ATIVA` ligada, um selo discreto "Demonstração" nos cartões das
     oportunidades de demonstração e, no detalhe, perto do local: "Oportunidade fictícia, criada
     para demonstração." Ajustar RNF-08 / CA-4, RS-31 (aviso de que os dados são fictícios), o
     contrato (como a tela sabe que a oportunidade é de demonstração) e os testes.
3. **Fase 6** (S5, resumo de erros no topo dos formulários, pendências abaixo).

## Bloqueios

Nenhum.

## Pendências técnicas conhecidas

- **Dependabot pausado até a entrega (decisão do usuário, 2026-12-05):** `open-pull-requests-limit: 0`
  em todos os ecossistemas de `.github/dependabot.yml`; os PRs de segurança continuam. **Depois de
  14/12:** tirar as quatro linhas `open-pull-requests-limit: 0`, mantendo as regras do `docker`
  (imagem `maven` sem nenhuma atualização automática, porque a tag embute o JDK; `eclipse-temurin`
  só com correções da linha 21; ADR-003). O `ignore` vale também para os PRs de segurança: a imagem
  `maven` (só do estágio de build) é atualizada à mão.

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
- **Da fatia 6** (lista completa no corpo e nos comentários do PR #27): `03-seguranca.md` e
  `06-rastreabilidade.md` incompletos no grafo (grandes demais para um agente; reextrair por faixas);
  teste da trava do perfil `dev` sem os casos `localhost@...` e sem conferir a saída; nova análise sem
  mudança (#28); "já analisada" e "dados mudaram" na mesma corrida de versão; `\s` do JavaScript mais
  largo que o do Java no CNPJ; login com dois avisos
  depois da recusa; saturação da tabela do limite por volume (RR-3); textos de documentação apontados
  pelo `contract-guardian` (ordem do teto de 254 no UC-36, RS-37 sem o apagamento ao desativar).
- **Dos ajustes de interface** (lista no corpo do PR): clique no véu da janela "Sair sem salvar?" fecha o
  menu e o foco cai no `body` (só mouse); teste de `disabled`/`aria-busy` no "Sair" novo; spinner
  copiado do `Button`; comentários do Navbar ainda com "CA-1" onde é CA-17; foco no `body` durante
  "Saindo..." (já existia); 
  contagem de critérios divergente em `02-requisitos.md` (343 × 300, de antes) para a recontagem da entrega;
  outros avisos do login (sucesso, "Entre para ver esta página") sem espaço antes do cartão.
- Deixados para a fatia que precisar: tratamento de `HandlerMethodValidationException` e a rota `*`.
- Uma sessão antiga pode ter o PATH sem `gh` e sem `mysql`. Nesse caso, usar o caminho completo.
- **`ux-reviewer` em todo `/gate`:** comparar com NBR 17225, NBR 17060, eMAG e gov.br, depois WCAG, depois NN/g e Baymard (sem GOV.UK; decisão de 2026-12-03) e preencher pelo Playwright
  o formulário inteiro, primeiro errado e depois certo. Safari e iPhone não foram testados.
