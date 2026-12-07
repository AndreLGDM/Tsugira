# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-07

## Onde estamos

- **Fases 1 a 8:** mescladas (Fase 8 em #43; tag `v1.0.0`). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **PR #44** (capturas de entrega com o cabeçalho atual, F7-14): aberto, aguardando o usuário.
- **Este PR (`fix/menu-360-painel`):** RNF-10 / CA-24, o painel do Menu abaixo de 768 px com fundo
  próprio, borda dourada e sombra escura, distinto do bloco de abertura da página inicial.

## Próximos passos, na ordem do usuário (2026-12-07)

1. **PR da busca:** descrição no cartão de oportunidade, cortada em 2 linhas; as quatro descrições
   das oportunidades de demonstração (mostrar as frases ao usuário antes de mudar e dizer como
   aplicar em produção); decisão P- sobre o público prioritário não travar a inscrição. O selo
   "Para mulheres" não muda.
2. **PR do link do YouTube:** o vídeo final do caminho feliz está pronto fora do repositório; o
   usuário publica como não listado e passa o link para o README e o `08-entrega.md`; o mesmo PR
   remove `docs/video/demonstracao-caminho-feliz.mp4`, se ainda existir.

## Tarefas do usuário

- **F7-14:** o iframe "Powered by Netlify" no site publicado ([`cenarios/fase-7.md`](cenarios/fase-7.md)).
- **Conta órfã no site publicado:** `percurso.fase8@example.com`; desativá-la como ADMIN em "Usuários".
- A categoria "Educação financeira" do site publicado virou "Finanças pessoais" no vídeo (decisão
  do usuário); "Gestão financeira do negócio" continua.
- Memória no Northflank; recriar o `tsugira_dev`; trocar a senha do ADMIN publicado depois da
  avaliação, por "Meus dados" (FV-9).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).
