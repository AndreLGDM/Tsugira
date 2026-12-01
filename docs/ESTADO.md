# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Toda sessão nova começa com `/retomar`.

**Atualizado em:** 2026-12-01

## Onde estamos

- **Fase atual:** 3 — UML, **entregue e aguardando as decisões do usuário** (perguntas abaixo) e
  o merge do PR da branch `docs/fase-3-uml`.
- **Fatia atual:** nenhuma (a construção só começa na Fase 5).
- **Repositório:** `AndreLGDM/ponte-transforma-futuros` (privado) no GitHub.
- **Mesclados em `main`:** Fases 0 a 2 (PRs #1, #6, #7, #12), Dependabot (#2 a #5) e
  infraestrutura (#9 a #11).

## Calendário (entrega em 2026-12-14)

| Fases | Prazo | Situação |
|---|---|---|
| 1 — Descoberta | — | entregue em 1/12 |
| 2 — Segurança | até 3/12 | entregue e mesclada em 1/12 |
| 3 e 4 — UML e Arquitetura | até 3/12 | Fase 3 entregue em 1/12; Fase 4 a fazer |
| 5 — Construção | 4 a 9/12 | a fazer |
| 6 e 7 — Integração e Verificação | 10 e 11/12 | a fazer |
| 8 — Entrega, e folga | 12 e 13/12 | a fazer |

**Ao fim de cada fase, dizer ao usuário se o projeto está dentro deste calendário.**
Situação em 1/12: dentro do prazo.

## Entregue na Fase 3

- `docs/04-uml/`: casos de uso (34 UCs, UC-01 a UC-34), atividades (5 fluxos, incluindo o
  limite de login do RS-04), classes (contrato com assinaturas completas e a tabela de rotas),
  ER (6 tabelas) e 34 diagramas de sequência, mais `sequencia/transversal-cadeia-de-seguranca.md`.
- 32 endpoints. UC-33 (criar `ADMIN`) e UC-34 (dados de demonstração) não têm endpoint.
- [`06-rastreabilidade.md`](06-rastreabilidade.md) iniciada: 27 RF, 35 RS e RNF-08 → UC →
  sequência → endpoint. A coluna de testes fica para a Fase 4 e as seguintes.
- ADR-014 a ADR-019, todos **propostos**: remoção lógica e exclusão de conta, `perfil` recusado
  só no cadastro (`@Null`), operação pública ignora o cookie, `ADMIN` sem data de nascimento,
  desenho das rotas (pares verbo e padrão), limite de vagas sem trava.
- `security-reviewer`: aprovado com ressalvas. Os achados 1, 2, 6, 7 e 10 foram corrigidos nos
  diagramas. Os achados 3, 4, 5, 8 e 9 mexem em `03-seguranca.md` e aguardam o usuário (Q-2 a Q-6).

## Perguntas em aberto para o usuário (Fase 3)

- **Q-1** Aprovar ou ajustar os ADR-014 a ADR-019.
- **Q-2** RS-10 contra RF-27/CA-7 (`ADMIN` excluindo a própria conta). (a) 409 no service e
  exceção registrada no RS-10, que é o que está modelado; (b) 403 no `SecurityConfig`, mudando o
  CA-7. O revisor prefere (b).
- **Q-3** RS-12: acrescentar a exceção do ADR-015 ao texto. No UC-02 (cadastro de
  organização), recusar também o `perfil` do nível de cima do corpo, ou só documentar que é
  ignorado?
- **Q-4** RS-22: a data de nascimento volta também no login e no cadastro. (a) mudar o texto
  para "só à própria pessoa"; (b) tirar o campo dessas respostas.
- **Q-5** Registrar em `03-seguranca.md` o `sort` do cliente ignorado (novo item no RS-26, com
  teste) e a corrida de vagas do ADR-019 como risco residual RR-14.
- **Q-6** Aviso "A organização verá seu nome, seu e-mail e esta mensagem." (PA-4b, RS-31) vira
  critério de aceitação em RF-19?
- **Q-7** Quatro 404 sem critério, definidos por analogia: UC-19, UC-20 (oportunidade
  removida), UC-23 (inscrição inexistente) e UC-32 (usuário inexistente).
- **Q-8** RF-18/CA-2: no detalhe, "Remover oportunidade" aparece só para o `ADMIN`; a
  organização dona remove por "Minhas oportunidades". Confirmar.
- **Q-9** `Location` só em `POST /api/oportunidades` (os outros recursos não têm leitura por
  id); ajustar a skill `api-conventions`.
- Ainda da Fase 1: conferir a olho o texto das metas 10.2, 10.3, 5.a e 5.b nos links da ONU
  citados em `01-visao.md`.

## Decisões do usuário

- Fases 0 a 2: registradas em `01-visao.md`, `02-requisitos.md` (P-1 a P-8) e na seção 8 de
  `03-seguranca.md` (PA-1 a PA-5); ADR-001 a ADR-013 aceitos.
- **Trava do graphify:** `--force` sem perguntar se o total de nós não cai mais de 10% e nenhum arquivo some (regra no `CLAUDE.md`, revista em 1/12).
- **Economia de cota:** cada agent tem `model` no frontmatter (lista no `CLAUDE.md`).
- **Ordem de construção da Fase 5:** essenciais, depois importantes, por último o desejável.
  Nenhum RF nem critério é cortado.
- Hipóteses H1 a H3 da visão "a validar"; o usuário traz os números. Não inventar estatísticas.
- Nas Fases 1 a 4, o grafo é atualizado **uma única vez ao fim de cada fase**.
- ADR-006: quebras de linha em LF pelo `.gitattributes`.

## Próximo passo exato

1. Usuário responde Q-1 a Q-9. As respostas que mexem em `03-seguranca.md` e `02-requisitos.md`
   vão para o `security-architect` e o `product-analyst`, no mesmo PR da Fase 3.
2. Merge do PR da Fase 3; `/clear`, `/retomar` e então `/planejar 4` (Arquitetura).

## Bloqueios

Nenhum. MySQL 8.4.9 instalado (serviço `MySQL84`, porta 3306).

- Na Fase 4 (prazo: 3/12), **o próprio usuário** executa
  `mysql -u root -p -e "source db/criar-banco.sql"` e copia a senha de `ponte_app` para o
  `.env`. A senha de `root` nunca é pedida.

## Pendências técnicas conhecidas

- **Fase 4:** confirmar no Context7 os 14 mecanismos do Spring listados no fim de `classes.md`.
  O de maior risco é o cookie `XSRF-TOKEN` na primeira resposta, inclusive em 401. Confirmar
  também os mecanismos citados em `03-seguranca.md`. Fixar: a rota exata do OpenAPI, as versões
  (gitleaks, `mysql:8.4` no CI), as variáveis do `.env.example` e um agrupamento que diferencie
  acentos na coluna de e-mail. Validar `db/criar-banco.sql` contra o MySQL 8.4.9.
- Os Mermaid da Fase 3 não foram renderizados; só foi conferido que os blocos fecham. Conferir
  no GitHub ao abrir o PR.
- Validar na primeira fatia: a resolução transitiva do Maven no OSV-Scanner; os jobs de backend
  e frontend do CI (rodam só quando existirem `backend/pom.xml` e `frontend/package-lock.json`);
  se `ponytail:ponytail` e `frontend-design:frontend-design` são pré-carregadas pelo campo
  `skills` dos agents.
- Dependabot pode registrar erro de arquivo não encontrado em `maven` e `npm` até a Fase 5.
- O Context7 ainda pede autenticação (`/mcp`).
- Grafo atualizado ao fim da Fase 3 (485 → 748 nós; 66 saíram, 329 entraram, gravado com `--force`). Os hooks de checkout e de commit disparam uma reconstrução em segundo plano que regrava
  `graphify-out/`. O graphify não lê `.sql` sem o extra `graphifyy[sql]`.
- O PATH de uma sessão antiga pode não enxergar `gh` e `mysql`; usar o caminho completo ou
  reabrir o terminal.
