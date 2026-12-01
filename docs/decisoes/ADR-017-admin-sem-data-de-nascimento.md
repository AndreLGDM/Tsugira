# ADR-017 — A conta `ADMIN` não tem data de nascimento

- **Situação:** Proposto (Fase 3, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** O `ADMIN` é criado na inicialização (ADR-012), fora do cadastro público. A seção 7
  de `03-seguranca.md` pede a decisão: a data de nascimento vem do ambiente ou fica vazia.
- **Decisão.** Fica vazia: `usuario.data_nascimento` aceita nulo, e só a conta criada pelo
  `AdminInicializador` nasce sem ela. Todo cadastro público continua exigindo a data e conferindo
  os 18 anos no service (RS-34), para cidadão e para organização.
- **Alternativas.** Variável `ADMIN_DATA_NASCIMENTO`: coleta um dado pessoal sem uso (RS-30) e
  cria mais uma validação na inicialização. Data fictícia fixa: dado falso no banco.
- **Consequência.** "Meus dados" do `ADMIN` mostra a data vazia. A coluna deixa de ser `NOT NULL`:
  quem garante a data nos cadastros públicos é o DTO e o service, com teste.
