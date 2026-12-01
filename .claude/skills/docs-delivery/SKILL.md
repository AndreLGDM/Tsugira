---
name: docs-delivery
description: Estrutura do README de entrega e de cada documento em docs/, pensados para um avaliador humano que lê o repositório no GitHub. Carregue ao escrever ou revisar README.md ou qualquer arquivo de docs/.
---

# Documentação de entrega

Quem lê é um **avaliador humano**, no GitHub, sem ninguém para perguntar. Ele avalia organização,
funcionamento, qualidade técnica, clareza da proposta, criatividade, impacto esperado e integração
entre frontend, backend e banco. Escreva em português do Brasil, direto, com frases completas.

## Regras gerais

- Cada documento começa com um parágrafo dizendo o que ele é e para que serve.
- Diagramas em Mermaid dentro do `.md` (renderizam no GitHub), com um parágrafo acima de cada um.
- Identificadores estáveis e rastreáveis: `RF-xx`, `RNF-xx`, `RS-xx`, `UC-xx`, `ADR-NNN`.
- Não copie conteúdo entre documentos: aponte com link relativo.
- Nenhum dado pessoal real, nenhum segredo, nenhuma captura com dado real.
- Fato sem fonte não entra: metas de ODS vêm da fonte oficial da ONU, com link.

## Documentos de `docs/`

| Arquivo | Conteúdo | Fase |
|---|---|---|
| `ESTADO.md` | fase atual, fatia atual, concluído, próximo passo exato, bloqueios, perguntas em aberto. Curto e **sempre reescrito** | todas |
| `01-visao.md` | problema, solução, ODS e metas citadas, público-alvo, impacto esperado, fora de escopo, checklist do edital com link para a evidência de cada item | 1 |
| `02-requisitos.md` | RF-xx, RNF-xx e histórias ("Como … quero … para …") com critérios de aceitação verificáveis | 1 |
| `03-seguranca.md` | ativos, atores, fluxos, STRIDE por fluxo, RS-xx com forma de verificação | 2 |
| `04-uml/` | casos de uso, atividades, classes, sequência (um arquivo por UC), ER | 3 |
| `05-arquitetura.md` | visão em camadas, versões fixadas, lista de endpoints, estrutura de pastas, backlog de fatias | 4 |
| `06-rastreabilidade.md` | RF/RS → UC → sequência → endpoint → testes | 3 em diante |
| `07-testes.md` | estratégia, como rodar, números finais de cobertura | 5 a 7 |
| `08-entrega.md` | roteiro de demonstração e de apresentação | 8 |
| `decisoes/ADR-NNN-titulo.md` | até 15 linhas: contexto, decisão, alternativas, consequência | quando houver decisão |

## README de entrega (Fase 8), nesta ordem

1. Nome e resumo em duas frases.
2. Problema.
3. ODS (com as metas citadas).
4. Público-alvo.
5. Impacto esperado.
6. Capturas de tela (celular e desktop).
7. Arquitetura em **um** diagrama Mermaid.
8. Tecnologias.
9. Como rodar — menos de dez linhas, três passos: executar `db/criar-banco.sql`, subir o backend,
   subir o frontend; e os usuários de demonstração.
10. Como testar.
11. Cobertura (números de backend e frontend).
12. Índice dos documentos de `docs/`.
13. "Como este projeto foi construído": segurança antes do código, UML como contrato, TDD,
    ponytail, graphify, agents e orquestradores.

## Critério de aceitação bem escrito

Verificável por teste, com dado concreto e resultado observável:

> **RF-07 / CA-2:** dado um cidadão já inscrito na oportunidade, quando ele tenta se inscrever de
> novo, então a API responde 409 e a tela mostra "Você já está inscrito nesta oportunidade."
