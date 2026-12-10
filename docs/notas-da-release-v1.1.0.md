# Notas da release v1.1.0

Texto da release `v1.1.0`, publicada no GitHub em 2026-12-10. Cobre o que entrou depois da
`v1.0.0` (commit `cefb91c`, 2026-12-07): os PRs #44 a #47. A busca ampliada e a cidade pela lista do
IBGE já estavam na `v1.0.0`.

---

**Tsugira v1.1.0**

Versão de encerramento da entrega. **Site de demonstração:** <https://tsugira.netlify.app>, no ar durante a
avaliação (dados fictícios; não cadastre dados reais). **Vídeo de demonstração:** <https://youtu.be/k5H6Dt8d4wc>.

## O que mudou desde a v1.0.0

- **Resumo da descrição no cartão** (#47): a busca e "Minhas oportunidades" mostram, logo abaixo
  do título, um resumo da descrição, com até 140 caracteres e no máximo 2 linhas, para a pessoa
  saber do que se trata sem abrir o detalhe. A descrição inteira continua no detalhe (RF-15 / CA-22,
  RF-12 / CA-8).
- **Descrições da demonstração** (#47): a migração `V6` trocou as descrições das quatro
  oportunidades de demonstração por frases com as palavras que as pessoas buscam, só onde o texto
  era exatamente o antigo e sem marcar as oportunidades como atualizadas.
- **Menu no celular** (#45): abaixo de 768 px, o painel do Menu fica visualmente separado do bloco de
  abertura da página (RNF-10 / CA-24).
- **Documentação** (#44, #46 e #47): capturas de entrega com o cabeçalho atual, link do vídeo de
  demonstração no README e no roteiro de entrega, e a decisão P-26 (quem não pertence ao público
  prioritário pode se inscrever).

## Testes

| Parte | Testes | Cobertura de linhas |
|---|---|---|
| Backend | 2489 | 98,5 % em `service` e `controller` |
| Frontend | 2795 | 99,03 % |

## Documentos

- Roteiros de demonstração e de apresentação: [`docs/08-entrega.md`](https://github.com/AndreLGDM/Tsugira/blob/v1.1.0/docs/08-entrega.md)
- Visão, ODS e checklist do edital: [`docs/01-visao.md`](https://github.com/AndreLGDM/Tsugira/blob/v1.1.0/docs/01-visao.md)
- Visão geral e como rodar: [`README.md`](https://github.com/AndreLGDM/Tsugira/blob/v1.1.0/README.md)

As senhas de demonstração não estão no repositório.
