# Cenários da Fase 7 — Verificação

Riscos levantados em 2026-12-06 pela skill `antecipar-cenarios`: pré-mortem (`product-analyst`),
casos de abuso (`security-architect`) e percurso por personas (`ux-reviewer`, no site publicado,
em 360 e 1280 px, sem criar conta). Origem: PM = pré-mortem, CA = casos de abuso, PP = personas.

Conferido pelo orquestrador antes da decisão: o site publicado já envia
`Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` e `http://` responde 301
para `https://` (risco de primeira visita sem HTTPS descartado).

## Riscos

| # | Técnica | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| F7-1 | PM, CA | Cadastro de cidadão e de organização (`dataNascimento`) | Ano a partir de +999999982 estoura em `nascimento.plusYears(18)` (`UsuarioService.criarUsuario`) e o endpoint público responde 500, também no site publicado. | Alto | Agora: recusar a data futura antes de somar anos, sem mudar a regra de idade; teste pela API nos dois cadastros com `+999999999-12-31`, `-999999999-01-01`, `0999-12-31`, conferindo que nada é criado nem o e-mail consultado (RR-2). |
| F7-2 | PM, CA | Editar oportunidade (`inicio`) | Na edição o início no passado é aceito (P-15) e não tem piso: `-999999999-01-01T00:00` passa e quebra na gravação (DATETIME do MySQL: 1000 a 9999), 500; anos 0001 a 0999 podem ser gravados e aparecer na busca pública. | Alto | Agora: piso no service com 400 em `inicio`: o início não pode ser anterior à data de publicação da oportunidade (`criadaEm`). Ajusta a P-15 (decisão do usuário). |
| F7-3 | PP, CA | Busca por "BPC", "Bolsa Família", "auxílio", "CadÚnico" | Os quatro termos trazem o mesmo cartão (entra pelo sinônimo "baixa renda"), sem dizer por quê; a pessoa entende que ali está o benefício, e uma organização falsa que marque "baixa renda" vira isca de golpe. | Alto | Agora: quando a busca tiver um termo de benefício, uma linha fixa junto da contagem: "O Tsugira não concede benefícios como BPC, Bolsa Família ou CadÚnico. Para eles, procure o CRAS da sua cidade ou o Meu INSS." Completa a F6-2. |
| F7-4 | PM | CRUD de categorias no site publicado | Só o ADMIN opera categorias, e o ADMIN publicado é único e secreto (RS-55, ADR-042): o avaliador opera 2 dos 3 CRUDs onde testa. | Alto | Agora: capturas (ou vídeo) do ADMIN operando os três CRUDs no `08-entrega.md` e o ADMIN local pelo `.env` no "Como rodar". Sem ADMIN compartilhado no site publicado. |
| F7-5 | PM | Contas de demonstração no site publicado | Se a `DEMO_SENHA` publicada for divulgada no repositório, qualquer visitante troca a senha ou exclui a conta (o próximo avaliador não entra) e pode publicar oportunidade proibida pelo edital, que fica no ar até o ADMIN remover. | Alto | Agora: senha da demonstração nunca no repositório; se o avaliador precisar dela, vai só pelo canal da entrega, e o usuário confere o catálogo publicado até a avaliação. |
| F7-6 | PM, CA | Percurso no site publicado (Playwright) | Sondagens lá bloqueiam contas por 15 min e enchem o log; contas e inscrições de teste ficam num banco que só o usuário lê; senha do ADMIN ou da demonstração colada na conversa fica no histórico; captura das listas do ADMIN mostra dados de pessoas reais. | Alto | Agora: rodada adversarial só local. No site publicado, só o percurso feliz com contas `@example.com` criadas e excluídas pela própria tela, mais uma única requisição de data extrema depois do deploy; logins com senha secreta e passos de ADMIN feitos pelo usuário; capturas só de telas públicas e contas de teste. Restringe, só no site publicado, a decisão "teste no navegador é de Claude". |
| F7-7 | PM | API no Northflank durante a avaliação | Memória do serviço ainda não conferida no painel; reinício, demora ao acordar ou pausa do sandbox na hora da avaliação reprovam "funcionamento". | Alto | Agora: o usuário confere memória e uso no painel. Fase 8: plano B no README (capturas e vídeo). |
| F7-8 | PM, CA | Todo `POST`/`PUT` com data que o Jackson não lê (`+1000000000-01-01`, `2026-02-30`, `31/12/2000`) | 400 genérico ("A requisição está inválida."), `title` em inglês ("Bad Request"), sem `campos`: não atende o "400 no campo" e a tela mostraria o erro longe do campo. | Médio | Agora: responder `campos.<campo>` com "Valor inválido." (sem valor nem tipo, RS-23), como o parâmetro de consulta inválido; diagrama transversal e matriz antes, API do Jackson conferida no Context7. |
| F7-9 | CA | Listagens paginadas (`page=2147483647`) | Deslocamento acima do inteiro provavelmente cai no tratador genérico: 500 sem sessão na busca pública. Não executado. | Médio | Agora: teste "página extrema não gera 500" em cada listagem; se confirmar, 400 em `campos.page` (RS-26). |
| F7-10 | CA | Rodada adversarial contra cada RS | Nenhum teste manda entrada hostil real por endpoint (foi assim que as datas passaram); a skill `security-baseline` resume só RS-01 a RS-35, e o revisor que segue a tabela dela deixa de fora RS-36 a RS-57. | Médio | Agora: um teste parametrizado "nunca 500" por DTO e por listagem (datas extremas, número ou vetor em campo de data, U+00A0); lista dos 57 RS tirada de `03-seguranca.md` e skill alinhada; `curl` do roteiro refeitos após o último deploy. |
| F7-11 | CA | Log do 500 (`ApiExceptionHandler`) | A linha traz só a classe da exceção: não dá para saber qual endpoint falhou nem separar sondagem de defeito. | Médio | Agora: acrescentar método e padrão da rota (sem parâmetros), com linha no RS-33 antes e teste de log capturado. |
| F7-12 | PP | Cadastros: data de nascimento na tela | A tela não confere os 120 anos: 1890 e 0001 passam ao sair do grupo e o aviso só vem da API no envio; colar "01/01/1890" dá outra frase ("Não entendemos a data colada"); de 9982 a 9999 a tela aceita como maior de idade (comparação de texto). Fere o critério 3. | Médio | Agora: os 120 anos em `validarData` com a mesma frase do servidor, colagem fora da faixa com essa frase, comparação numérica e teste com 9999. |
| F7-13 | PM, PP, CA | Topo: página atual | Só a cor indica a página atual nos itens de primeiro nível, no botão do grupo e no ☰ (contraste entre eles ~1,7:1; todos já em peso 700). Fere NBR 17225, eMAG 4.2, WCAG 1.4.1. | Médio | Agora: a mesma barra dourada vertical que já marca o painel, só por CSS sobre `[aria-current='page']`, nos três lugares, largura reservada, sem sublinhado (decisão de 2026-12-05); remover o seletor morto `.link.buscar[aria-current='page']`. |
| F7-14 | PP | Todas as páginas: selo "Powered by Netlify" | O iframe do selo, invisível por causa da CSP, recebe o foco do Tab sem foco visível e o leitor de tela lê uma região em inglês. Fere eMAG 4.4, WCAG 2.4.7 e 3.1.2. | Médio | Agora: o usuário desliga o selo no painel do Netlify; conferido depois pelo Playwright. |
| F7-15 | PP | Envio dos cadastros com internet instável | Status 0 ou 5xx: "Não foi possível conectar..." mesmo com a conta criada; ao reenviar, "Este e-mail já está cadastrado." sem caminho. Fere o critério 10. | Médio | Agora: "Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.", com o link "Entrar", como o `semConfirmacao` das outras telas. |
| F7-16 | PM | Checklist do edital (`01-visao.md`) | As 9 linhas estão ☐, com evidências que apontam para fases futuras; links relativos podem estar quebrados; metas da ONU sem conferência desde a Fase 1. | Médio | Agora: ☑ só com link para arquivo, teste ou CI existentes; conferir os links de `docs/`; o usuário confere as metas 10.2, 10.3, 5.a e 5.b. |
| F7-17 | PM | Pendências que ferem os critérios | Login com dois avisos depois da recusa; erro do envio esconde a falha da lista ao trocar a UF (P1); rótulo do campo com erro sai do topo a 360 px; foco no `body` durante o envio pelo `disabled` do `Button` (três listas de pendências). | Médio | Agora, depois dos pedidos obrigatórios; a correção no `Button` resolve três de uma vez; o resto fica no PR como conhecido. |
| F7-18 | PM, CA | `/ponytail-audit` e cobertura, perto da entrega | Muitos achados no fim; refatorar sem teste causa regressão; a auditoria pode marcar como redundante um controle de segurança (null depois do `@NotNull`, `@Null` do ADR-015). | Médio | Agora: auditoria só gera relatório; corrigir só 500, segurança de impacto alto e critérios; remoção em arquivo citado por RS passa pelo `security-reviewer`, em commit separado; código congelado em 11/12. |
| F7-19 | PM | 768 px e Safari | O teste no navegador cobriu 360 e 1280 px; o RNF-01 promete 768, e Safari e iPhone nunca foram testados. | Médio | Agora: 768 px no percurso; WebKit em 360 px se o Playwright MCP permitir sem dependência nova; o resto vira limitação registrada. |
| F7-20 | PM | Teste local (`tsugira_dev` sujo) | A demonstração local não sobe (categoria removida) e há contas de teste antigas: o teste no navegador e as capturas da Fase 8 saem sujos ou nem saem. | Médio | Agora: o usuário recria o schema `tsugira_dev` (resolve as pendências 1 e 3 do ESTADO). |
| F7-21 | PP | Telas de acesso com a API lenta | "Carregando..." sem explicação por até 20 s enquanto a API do Northflank acorda. | Médio | Fase 8: depois de 5 s, "O serviço está demorando para responder. Aguarde um pouco." na mesma região. |
| F7-22 | PP | Datas conferidas com o relógio do navegador | Num telecentro com a data errada, a tela recusa prazo, início e idade válidos e não envia, embora quem decida seja o servidor. | Médio | Depois: risco aceito e registrado (mudar o bloqueio mexe em todas as telas com data). |
| F7-23 | CA | Regra dos 18 anos para quem nasceu em 29/02 | Hoje é aceito em 28/02 do ano em que faz 18 (`plusYears`, teste do frontend afirma isso). Pela Lei 810/1949, art. 3, o prazo vence no dia seguinte (1º/03). | Baixo | Agora: adotar 1º/03 (recusa em 28/02), endurecendo o teste existente e acrescentando o do backend. É regra do edital: decisão do usuário. |
| F7-24 | PM | Grafo e números em `docs/` | `03-seguranca.md` e `06-rastreabilidade.md` grandes demais para um agente de uma vez; cobertura do `07-testes.md` pode não bater com o CI; contagem de critérios diverge (343 × 300). | Baixo | Agora: reextrair os dois por faixas e tirar a cobertura do CI verde; recontagem na Fase 8. |
| F7-25 | PM | Erro ao montar uma tela | Sem `errorElement`, o React Router mostra a página padrão em inglês. | Baixo | Agora, se sobrar prazo: reaproveitar a `NaoEncontradaPage` ou o `ErroAoCarregar`. |
| F7-26 | PP | Cartão de oportunidade | "Início" aparece antes de "Prazo para se inscrever"; quem lê de cima para baixo toma o início como prazo. | Baixo | Agora (só apresentação): prazo antes do início. Não contraria a P-15. |

## Pedido do usuário incluído na fase (2026-12-06)

Ícones de mensagem padronizados pelo Design System do gov.br: erro com círculo e X (inclusive
erro de campo e o resumo "Corrija N campos"), alerta com triângulo e exclamação, informação com
círculo e "i", sucesso com o ✓ simples atual. SVG de um único conjunto, mesmo tamanho e
alinhamento, `aria-hidden`, contraste AA, cor nunca como único sinal; padrão registrado na skill
`react-components`.

## Decisões do usuário

2026-12-06: todos os itens como recomendado, com dois ajustes.

- **F7-3:** texto fixo, mostrado quando a busca casar com BPC, Bolsa Família, auxílio ou CadÚnico:
  "O Tsugira não concede benefícios nem faz inscrição no CadÚnico. Para BPC, Bolsa Família ou
  CadÚnico, procure o CRAS da sua cidade. Para o BPC, também o Meu INSS ou o telefone 135."
  (CadÚnico não é benefício.)
- **F7-4:** mantida a decisão 7 da publicação de teste (`ADMIN_EMAIL` dedicado, `ADMIN_SENHA`
  exclusiva). A credencial do ADMIN do site publicado vai ao avaliador **só pelo formulário de
  entrega**, para ele operar o CRUD de categorias pela interface; capturas ou vídeo no
  `08-entrega.md` são o plano B. **O usuário troca a `ADMIN_SENHA` depois da avaliação.**
- **F7-2:** o início editado não pode ser anterior à data de publicação (`criadaEm`); ajusta a P-15.
- **F7-22:** risco aceito, sem mudança.
- **F7-23:** quem nasceu em 29/02 completa 18 anos em 1º/03 (Lei 810/1949, art. 3).
- Tarefas do usuário, em paralelo: desligar o selo do Netlify (F7-14), conferir a memória no
  Northflank (F7-7), recriar o `tsugira_dev` (F7-20; passo a passo quando chegar a hora) e
  conferir as metas da ONU (F7-16).
- **F7-14 aberto (2026-12-07):** o Playwright, numa sessão nova, encontrou no site publicado o
  iframe "Powered by Netlify" (216 × 92 px, fixo, `tabindex` 0) que o Netlify injeta pelo script
  `/.netlify/scripts/hud?variant=public` (`data-account-tier="free"`): o Tab depois do último link
  do rodapé cai nele, sem foco visível, porque a CSP bloqueia o conteúdo. A conferência visual não o
  mostra. **Resolvido (2026-12-07):** o usuário desmarcou "Show the badge on this project" no painel
  do Netlify; numa sessão nova do Playwright, a página não tem mais iframe nem o script do `hud`, e o
  Tab depois de "Ajuda" sai da página e volta ao primeiro link.
- **Conta órfã do percurso da Fase 8 (2026-12-07):** `percurso.fase8@example.com`, cidadã de teste sem
  inscrição que ficou sem a senha, foi desativada pelo usuário como `ADMIN` no site publicado.
- **Metas da ONU (F7-16) conferidas:** a 5.a fica só como contribuição indireta
  ([`01-visao.md`](../01-visao.md#ods-e-metas)).
