# Cenários antecipados: descrição no cartão

Fatia pedida pelo usuário em 2026-12-07: a descrição da oportunidade no cartão (busca e "Minhas
oportunidades"), descrições novas para as quatro oportunidades de demonstração e a decisão P-26
(inscrição fora do público prioritário). Fato apurado antes da análise: `OportunidadeResponse` e
`MinhaOportunidadeResponse` não trazem a descrição, então a fatia muda o contrato e precisa de
diagrama e matriz (regra 3).

Técnicas: pré-mortem (`product-analyst`), casos de abuso e personas (`ux-reviewer`). Os casos de
abuso foram feitos pelo `security-reviewer`, porque o `security-architect` estava sem cota do modelo
até 12/12. Critério obrigatório: skill `criterios-do-andre`.

| # | Técnica (e persona ou ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | Personas (leitor de tela), pré-mortem, abuso (golpista) | Cartão na busca, com até 50 por página | Se o corte em 2 linhas for só CSS, o leitor de tela ouve até 2000 caracteres por cartão, enquanto quem enxerga lê 2 linhas. O golpista também pode deixar as 2 linhas inocentes e pôr o golpe depois. | alto | Agora: o backend manda só um trecho (campo `resumo`, até 140 caracteres, cortado no fim de uma palavra e terminado em "…"), e o CSS limita a 2 linhas. Os olhos e o ouvido recebem quase o mesmo texto, e a página fica mais leve. |
| 2 | Abuso (golpista) | Cartão na busca | Telefone, PIX ou "taxa" escritos na descrição passam a aparecer na lista, onde não há o aviso contra golpe do detalhe (RF-16). A edição não passa por nova análise (P-7, RR-4). Nenhum RS cobre o conteúdo do texto. | alto | Agora: só documentação. Registrar em `03-seguranca.md` (RR-4) que o trecho aparece na lista, e que o aceite do risco continua valendo porque o trecho é curto e o detalhe mantém o aviso. |
| 3 | Abuso (usuário mal-intencionado) | Cartão (RS-20) | Os testes RS-20 do cartão só põem marcação HTML no título. Uma regressão no trecho passaria sem ninguém ver. | alto | Agora: estender os testes RS-20 da busca e de "Minhas oportunidades" ao trecho. |
| 4 | Pré-mortem (organização, cidadão) | Editar oportunidade → "Minhas inscrições" | Com o texto à vista, as organizações passam a editar mais. Toda edição grava `editadaEm`, e o inscrito vê "A organização atualizou..." mesmo quando só o texto mudou. | alto | Depois, numa fatia própria, se o usuário quiser. Contraria a regra atual (RF-20 / CA-7, RS-48). Agora: pendência no PR. |
| 5 | Pré-mortem, abuso (operador) | Aplicar as descrições novas no site publicado | O inicializador não roda de novo onde a demonstração já existe. Editar pela tela marca `editadaEm` (a Marina vê o aviso, o detalhe mostra "Atualizada em" e o vídeo deixa de bater). Um `UPDATE` por SQL pula a validação do RS-16 e não deixa registro. | médio | Agora: um `UPDATE` só da coluna `descricao`, executado pelo usuário (a senha não passa por Claude), com textos já conferidos pela regra do RS-16 (20 a 2000 caracteres, sem caracteres de controle). O `tsugira_dev` recriado já nasce com os textos novos. |
| 6 | Personas (leitor de tela) | Ordem do cartão | Se o trecho entrar antes dos selos no código, o leitor fala o texto antes de "Para mulheres". | médio | Agora: título, depois selos, depois trecho, com o trecho fora do link do título. Testar a ordem. |
| 7 | Personas, pré-mortem, abuso | Cartão em 360 px e no zoom de 200% | Uma palavra longa ou uma URL sem espaço abre rolagem lateral. | médio | Agora: `overflow-wrap: anywhere`, como no título, conferido no Playwright em 360 px e no zoom de 200%. |
| 8 | Pré-mortem (organização, cidadão) | P-26 | A organização pode ler "Para mulheres" como restrição e não saber o que fazer com a inscrição de quem não se encaixa. | médio | Agora: a P-26 diz que o sistema não trava a inscrição nem tem dado para conferir, e que a organização analisa a inscrição como qualquer outra (Aceitar ou Recusar). |
| 9 | Personas (organização) | "Minhas oportunidades" | Ali o título não é link. O texto inteiro só se lê por "Editar", e na oportunidade removida pelo ADMIN não se lê. | médio | Descartar: o texto é da própria organização, que o escreveu. "Editar" mostra o texto inteiro. |
| 10 | Pré-mortem (organização) | Campo "Descrição" do formulário | A organização começa com apresentação institucional, e as 2 linhas não dizem o que a pessoa recebe. | médio | Depois: dica no campo. Fica fora do escopo "sem nada além" do plano. |
| 11 | Personas (idosa), pré-mortem | Ler o cartão e tocar no trecho | O "…" é um sinal fraco de que existe mais texto, e tocar no trecho não faz nada. | médio | Agora: manter só o título como link, com o alvo de toque atual, e conferir no Playwright. Um "Ver detalhes" visível fica para depois. |
| 12 | Personas (ADMIN com pressa) | Grade em 768 e 1280 px | Um trecho de 1 linha ao lado de um de 2 desalinha os dados abaixo. | baixo | Agora: reservar a altura de 2 linhas a partir de 768 px, como a faixa de selos. |
| 13 | Abuso | Caracteres de controle, bidi e invisíveis | Já coberto pelo passo 2 do RS-16 na criação e na edição. | baixo | Agora: só conferir que o teste continua verde. |
| 14 | Personas (descrição repete o título) | Cartão | As 2 linhas ficam gastas com o que já está no título. | baixo | Resolvido para a demonstração pelos textos novos. Para as organizações, junto do item 10. |

## Decisões do usuário (2026-12-08)

- **Fazer agora, como proposto:** 1, 2 e 8. No item 1, fica como pendência que o termo buscado
  depois dos 140 caracteres não aparece no trecho (o detalhe continua com o texto inteiro).
- **Item 5, revisto pelo usuário:** em vez de um `UPDATE` manual, a migração Flyway `V6` atualiza
  a descrição só das quatro oportunidades de demonstração, com a condição de o texto atual ser
  exatamente o antigo (comparação binária, `utf8mb4_bin`, porque o agrupamento da tabela ignora
  acento e maiúscula), sem tocar em `editada_em`, para não gerar o aviso de "atualizada". Testada no
  `tsugira_test`. Decidido pelo orquestrador: a `V6` também incrementa `versao`, para que um
  formulário de edição aberto antes dela receba o conflito em vez de gravar o texto antigo.
- **Adiar, como pendência no PR:** 4, 10 e 11.
- **Descartar:** 9.
- **Feitos sem pergunta, porque regras existentes os cobrem:** 3 (RS-20), 6 e 7 (NBR 17225), 12 e 13 (RS-16).
- As quatro frases da demonstração foram aprovadas como estão.
- Diagrama e matriz na conversa principal, sem o `uml-architect` (sem cota do modelo até 12/12);
  troca registrada no PR.
