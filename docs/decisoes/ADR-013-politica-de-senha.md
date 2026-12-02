# ADR-013 — Política de senha: caracteres do teclado, com letra, número e símbolo

- **Situação:** Aceito (Fase 2, 2026-12-01); revisado no PR de senhas (2026-12-02), por decisão do usuário.
- **Contexto.** O público tem pouca familiaridade digital e usa aparelhos variados: a mesma letra
  acentuada pode virar outros bytes em outro teclado, e o espaço some ao colar. A regra anterior
  (de 8 caracteres a 72 bytes, todo o Unicode, uma letra e um número) aceitava `senha123`.
- **Decisão.** De 8 a 72 caracteres, só do `!` ao `~` do ASCII: letras sem acento, números e os 32
  símbolos da lista da OWASP, com `_` e `-`; sem espaço. Um caractere é um byte: o limite do
  ADR-022 vale igual, dito em caracteres. Cadastro, troca, redefinição e contas do ambiente exigem
  letra, número e símbolo; login e "senha atual" conferem só os caracteres (RS-02, RS-03, RS-32).
- **Alternativas.** Não exigir composição, como recomendam OWASP e NIST: recusada pelo usuário,
  que quis o símbolo. Manter todo o Unicode: senha que não entra em outro aparelho.
- **Consequência.** `Senha123!` passa, e o símbolo dá trabalho no celular; o medidor (ADR-032) e o
  aviso de senha vazada (ADR-033) compensam em parte (RR-8). Senha antiga com acento ou espaço não
  entra mais (só contas de teste), e `ADMIN_SENHA` ou `DEMO_SENHA` sem símbolo impedem o início (RS-29).
