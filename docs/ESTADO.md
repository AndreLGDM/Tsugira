# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-06

## Onde estamos

- **Fase atual:** 5 — Construção **concluída**: fatias 1 a 6 mescladas (#15, #23, #24, #25, #26,
  #27), com os PRs de senhas (#21), 4 (#22) e de ajustes de interface (#28). Os três CRUDs do edital estão operáveis pela interface.
- **Etapa atual:** **Fase 7 — Verificação, pronta para começar** (branch `feat/fase-7`). A Fase 6
  (integração) foi mesclada em 2026-12-06 (#41), com a idade máxima de 120 anos no cadastro
  (RF-02 / CA-7) acrescentada antes do merge.
- **Repositório:** `AndreLGDM/Tsugira` (o GitHub redireciona o nome antigo em minúsculas). A cópia local `backup/fatia-2-gate9` pode ser apagada.

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 a 4 — Planejamento | até 3/12 | entregues e mescladas em 1/12 |
| 5 — Construção | 4 a 9/12 (meta: 7/12) | fatias 1 a 6 mescladas (a 6 em 5/12) |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | Fase 6 mesclada em 6/12 (#41); Fase 7 a fazer |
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

- **Fase 6 (2026-12-06):** os 12 riscos de `docs/cenarios/fase-6.md` como recomendado: F6-6
  (campo de usuário oculto na `/nova-senha`) descartada por segurança; e-mail e data de nascimento
  nunca são trocados pela equipe (excluir a conta e cadastrar de novo; para `ORGANIZACAO`, o texto
  avisa que as oportunidades saem do ar). Sem "pobre" nem "carente" no dicionário. Teste do ADMIN
  com `ADMIN_EMAIL`/`ADMIN_SENHA` de teste só no processo; a conta ADMIN local do usuário (id 13)
  foi reativada ao subir de novo com o `.env` (conferido no log).
- **Acesso com sessão ativa e Ajuda por perfil (2026-12-06):** os 14 riscos de
  `docs/cenarios/acesso-e-ajuda.md` como recomendado (o "Sair" do aviso da `/nova-senha` fica na
  tela, exceção ao RF-04 / CA-5 só nesse botão; ADMIN vê na Ajuda só "Quero trocar minha senha" e o
  e-mail; RR-36 aceito). AS-5 e AS-6 decididos na construção (registrados no PR).
- **`/gate`, teste alterado depois do código (2026-12-06):** o `code-reviewer` classifica cada
  alteração (acompanhou o contrato, corrigiu teste errado ou afrouxou); qualquer "afrouxou" bloqueia
  o PR até a verificação voltar a ser tão forte quanto antes (regra na skill `gate`).
- **Cidade pela lista do IBGE (2026-12-06, #39):** decisões A a D em `docs/cenarios/cidade-ibge.md`
  e ADR-045. No site publicado, a V5 a V5_2 rodaram (log do Northflank) e o usuário conferiu a
  cidade certa nas oportunidades de demonstração. A contagem de casadas e sinalizadas no banco
  publicado fica para a Fase 7 (rodada de testes no site publicado).
- **Banco publicado (2026-12-06):** a senha dele nunca passa por Claude; leitura do banco publicado
  só pelo usuário. A CLI do Northflank não está mais autenticada nesta máquina.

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
2. Contas de teste no `tsugira_dev` das fatias anteriores e as `ajustes.cidada.teste@example.com` e `ajustes.retorno.teste@example.com` (ajustes de interface) (`ux-reviewer` e fatia 5), e as `acesso.cidadao.teste@example.com` e `acesso.organizacao.teste@example.com` (acesso-e-ajuda), as da Fase 6 (`fase6.persona.teste`, `fase6.org.aprovada`, `fase6.org.rejeitada` e o ADMIN de teste `fase6.admin.teste`, desativado; todas `@example.com`), com os scripts já
   entregues; avaliar a troca da senha do `tsugira_app` (item da fatia 2).
3. **Carga de demonstração local não sobe** (2026-12-06; a `DEMO_SENHA` já segue a política): o
   `DemoInicializador` usa as categorias 1 a 6 da V2 pelo id (`shortcut:`), e uma delas foi
   removida no `tsugira_dev` em testes antigos ("A categoria escolhida foi removida."). Recriar o
   schema `tsugira_dev` resolve este item e o 1. O site publicado não é afetado.

## Próximo passo exato

Nesta ordem:
1. **Publicação de teste: concluída em 2026-12-05** (`docs/09-publicacao.md`, ADR-043): site em
   <https://tsugira.netlify.app>, API no Northflank (`c8c8e78`); `ADMIN` único, e-mail pela 587,
   `ADMIN_SENHA` apagada, `SHOW GRANTS` sem privilégio global, "Enviados" esvaziado. Restam no
   roteiro: memória do serviço no painel e o percurso completo no navegador do site publicado
   (a busca, o selo e a frase de demonstração já conferidos lá em 2026-12-06).
2. **Fase 7 — Verificação (agora).** Começa pelo `/feature fase-7` (cenários com
   `antecipar-cenarios` e uma aprovação). Roteiro (`PROMPT_CLAUDE_CODE.md`, Fase 7):
   `/ponytail-audit`, revisão de segurança contra cada RS-xx (rodada adversarial), relatório de
   cobertura e checklist do edital (`docs/01-visao.md`); `/graphify . --update` (reextração dos
   documentos). **Pedidos do usuário (2026-12-06, ao mesclar o #41), obrigatórios:**
   - **Data extrema não gera 500:** `+999999999-12-31`, `-999999999-01-01` e similares, em todo
     endpoint que recebe data (cadastro de cidadão e de organização, oportunidade: prazo, início,
     filtros de data, se houver), respondem 400 no campo. Hoje `plusYears(18)` em
     `UsuarioService.criarUsuario` pode lançar `DateTimeException` (500 pelo tratador genérico,
     `ApiExceptionHandler`). Teste pela API em cada endpoint.
   - **Os dois testes que faltaram do RF-02 / CA-7:** ordem "120 anos antes do e-mail" com e-mail
     repetido (`existsByEmail` nunca chamado; RR-2) e os limites exatos (hoje menos 121 anos:
     400; mais um dia: aceito) no cadastro de organização.
   - **Navegador:** a mensagem "A data indica mais de 120 anos. Confira o ano de nascimento."
     aparece junto do campo de data nos dois cadastros (360 e 1280 px).
   - Também: o segundo sinal da página atual no topo (pedido de 2026-12-05), o percurso completo no
     site publicado (inclui buscar BPC, Bolsa Família, auxílio e CadÚnico, item 11 de
     `docs/cenarios/fase-6.md`) e as pendências do PR #41 que couberem no prazo.
   Precisa de: RF-02, RF-11 e RS-34 em `02-requisitos.md` e `03-seguranca.md`; sequências UC-01,
   UC-02 e as de oportunidade; `docs/01-visao.md` (checklist do edital).

## Bloqueios

Nenhum.

## Pendências técnicas conhecidas

- **Dependabot pausado até a entrega (decisão do usuário, 2026-12-05):** `open-pull-requests-limit: 0`
  em todos os ecossistemas de `.github/dependabot.yml`. **Depois de
  14/12:** tirar as quatro linhas `open-pull-requests-limit: 0`, mantendo as regras do `docker`
  (imagem `maven` sem nenhuma atualização automática, porque a tag embute o JDK; `eclipse-temurin`
  só com correções da linha 21; ADR-003). O `ignore` vale também para os PRs de segurança: a imagem
  `maven` (só do estágio de build) é atualizada à mão.
  **Segurança (decisão do usuário, 2026-12-06):** os alertas do Dependabot
  estão ligados no repositório; os PRs automáticos de segurança ficam desligados. Alerta novo:
  a correção é aplicada à mão num PR próprio, como no #36.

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
- **Da busca ampliada** (lista completa no corpo do PR): contador de letras no campo da busca (Fase 6);
  `categoriaId` inexistente no endereço; texto só com sinais ("!!!") vale como vazio; "cin" casa
  "cinquenta" pelo prefixo; troca do apóstrofo repetida no service; `PageRequest.of` redundante;
  link "Buscar oportunidades" aparece em `/oportunidades/` (com barra); seletor CSS morto
  `.link.buscar[aria-current='page']`; "Minhas inscrições" sem a marca de demonstração (RR-32 g);
  dica "público geral" no atalho para mulheres (item 24, Fase 6).
- **Da cidade pela lista do IBGE** (lista completa no corpo do #39): P1 erro do envio esconde a
  falha de carregar a lista ao trocar a UF; P2 "Essa cidade não fica nesse estado" para texto que
  nunca foi cidade; `definirCidade` duplicado nos dois services; `ESCOLHA_DA_LISTA` repetido nos
  validadores e no campo; imagens `docs/img/busca-ampliada-*` sem referência. (P3 e P4 resolvidos
  na `acesso-e-ajuda`.)
- **Do acesso com sessão ativa e Ajuda por perfil** (lista completa no corpo do #40; foco pela
  `ProtectedRoute`, Toast em 360 px, campo de usuário oculto e dicas de Meus dados viraram F6-3 a
  F6-6): desvio silencioso das telas de acesso; marca `sessaoExpirada` numa entrada antiga do
  histórico (RR-36 d); prazo de 20 s do "Sair" da `/nova-senha` sem teste;
  `RotaDeVisitante.test.jsx` repete casos do `destinoSeguro.test.js`; auxiliar `avisoDoSelo` no
  teste de Minha organização; RF-30 / CA-6 sem o identificador em `Navbar.test.jsx` e
  `OportunidadeDetalhePage.test.jsx`.
- Deixados para a fatia que precisar: tratamento de `HandlerMethodValidationException` e a rota `*`.
- Uma sessão antiga pode ter o PATH sem `gh` e sem `mysql`. Nesse caso, usar o caminho completo.
- **`ux-reviewer` em todo `/gate`:** comparar com NBR 17225, NBR 17060, eMAG e gov.br, depois WCAG, depois NN/g e Baymard (sem GOV.UK; decisão de 2026-12-03) e preencher pelo Playwright
  o formulário inteiro, primeiro errado e depois certo. Safari e iPhone não foram testados.
