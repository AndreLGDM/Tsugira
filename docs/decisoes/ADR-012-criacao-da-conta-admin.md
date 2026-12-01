# ADR-012 — Conta `ADMIN` e contas de demonstração criadas a partir do ambiente

- **Situação:** proposta na Fase 2 (2026-12-01); aguarda aprovação do usuário.
- **Contexto.** Não existe cadastro público de `ADMIN` (RF-01 / CA-4), e o avaliador precisa de
  um usuário de cada perfil sem cadastrar nada (RNF-08). Senha conhecida no repositório seria um
  acesso de administração aberto a quem lesse o README.
- **Decisão.** Na inicialização, o backend cria o `ADMIN` com `ADMIN_EMAIL` e `ADMIN_SENHA` do
  `.env`, só se não houver usuário com esse e-mail; a senha segue a política (RS-02) e vai para o
  banco em BCrypt. Os dados de demonstração só são carregados quando ativados de propósito, com a
  senha de `DEMO_SENHA`. Nenhuma senha nem hash vai para o repositório (RS-29).
- **Alternativas.** Hash de senha conhecida em migração ou arquivo de dados: prático, mas a
  credencial fica pública e a organização de demonstração já nasce aprovada. Tela de primeiro
  acesso: quem chegar primeiro vira `ADMIN`. Inserir à mão no banco: exige gerar o hash por fora.
- **Consequência.** Quem instala define duas senhas no `.env`; o README lista só os e-mails
  fictícios. Os dados de demonstração não podem ser SQL puro: o hash é calculado ao carregar.
