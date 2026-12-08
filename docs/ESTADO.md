# Estado do projeto

> Arquivo curto e sempre reescrito (não é um diário). Ao retomar o trabalho, leia este arquivo primeiro.

**Atualizado em:** 2026-12-08

## Onde estamos

- **Fases 1 a 8:** mescladas (a Fase 8, entrega, em #43). **Tag `v1.0.0` e release publicadas** no
  commit `cefb91c`, com o CI verde em `main`. Números em [`07-testes.md`](07-testes.md); checklist do
  edital com evidência em [`01-visao.md`](01-visao.md). Entrega em **2026-12-14**.
  **Repositório:** `AndreLGDM/Tsugira`.
- **Depois da tag:** #45 (RNF-10 / CA-24, painel do Menu no celular distinto do bloco de abertura),
  #44 (capturas `entrega-*` com o cabeçalho atual, F7-14 resolvido; mesclado por squash, sem o vídeo
  local reprovado no histórico) e #46 (link do vídeo de demonstração no README e no
  [`08-entrega.md`](08-entrega.md); `music/` no `.gitignore`).
- **Branch `feat/descricao-no-cartao`: pronta para começar** (próximo passo abaixo).

## Vídeo de demonstração

- **Link:** <https://youtu.be/k5H6Dt8d4wc>, não listado, 4 min 36 s, 4K a 60 fps, gravado no site
  publicado. O arquivo fica fora do repositório; o
  [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4) continua como plano B do `ADMIN`.
- **Música de fundo:** é uma faixa com reivindicação de direitos autorais no YouTube, sem impacto
  no vídeo. Se o detentor mudar a política, a faixa pode ser trocada só no áudio, sem mexer na
  imagem.

## Próximo passo: PR da busca (branch `feat/descricao-no-cartao`, plano do usuário de 2026-12-07)

Sessão nova: `/retomar` chama `/feature` desta fatia. Escopo, sem nada além:

- **a. Descrição no cartão de oportunidade:** cortada em 2 linhas com reticências, logo abaixo do
  título, em todo lugar onde o cartão aparece (busca, "Minhas oportunidades" e outros). A descrição
  inteira continua no detalhe. Conferir em 360 px e no zoom de 200%, e que o leitor de tela lê o
  título antes da descrição. Mudança de apresentação: sem diagrama nem matriz, se o campo
  `descricao` já vier na resposta da busca (conferir; se não vier, é contrato e precisa de diagrama).
- **b. Descrições das quatro oportunidades de demonstração** no `DemoInicializador`, com as palavras
  que as pessoas buscam. Exemplo do usuário: "Informática básica para adultos" → "Curso de
  computador e internet, do zero, em turmas pequenas e com material emprestado." **Mostrar as
  quatro frases ao usuário antes de mudar** e dizer como aplicar no site publicado (o inicializador
  só cria o que não existe).
- **c.** O selo "Para mulheres" não muda.
- **d. Só documentação:** decisão na tabela de `02-requisitos.md` (próximo número P-, data
  2026-12-07) e na rastreabilidade. Pergunta: "Uma pessoa que não pertence ao público prioritário
  pode se inscrever?" Resposta: "Sim. O público prioritário indica para quem a oportunidade foi
  pensada e orienta a busca e o destaque (RF-17), mas não trava a inscrição: o sistema não coleta
  gênero". O texto do usuário chegou cortado nesse ponto; completar com o sentido evidente (não há
  dado para conferir) e mostrar a frase final no resumo do plano.

## Tarefas do usuário

- A categoria "Educação financeira" do site publicado virou "Finanças pessoais" no vídeo (decisão
  do usuário); "Gestão financeira do negócio" continua.
- Memória no Northflank; recriar o `tsugira_dev`; trocar a senha do ADMIN publicado depois da
  avaliação, por "Meus dados" (FV-9).

## Decisões e pendências

- Decisões da Fase 7: [ADR-046](decisoes/ADR-046-verificacao-no-site-publicado.md) e o corpo do #42.
- Histórico das categorias: só gravado, sem tela de consulta (registrado no `08-entrega.md`).
- Pasta local `music/` (faixa do vídeo) não rastreada; não entra no repositório.
- `02-requisitos.md`, `03-seguranca.md`, `classes.md` e `06-rastreabilidade.md` mantêm no grafo os
  nós anteriores à Fase 8 (grandes demais para um extrator).
- Skills `security-baseline`, `react-components` e `criterios-do-andre` editadas só localmente
  (`.claude/` está no `.gitignore`).
