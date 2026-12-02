# ADR-013 — Política de senha: caracteres do teclado, com maiúscula, minúscula, número e símbolo

- **Situação:** Aceito (Fase 2, 2026-12-01); revisado no PR de senhas (2026-12-02), por decisões do usuário.
- **Contexto.** O público tem pouca familiaridade digital e usa aparelhos variados: a letra acentuada
  vira outros bytes em outro teclado, e o espaço some ao colar. A regra da Fase 2 (de 8 caracteres a
  72 bytes, todo o Unicode, uma letra e um número) aceitava `senha123`.
- **Decisão.** De 8 a 72 caracteres, só do `!` ao `~` do ASCII (letras sem acento, números e os 32
  símbolos da lista da OWASP), sem espaço: um caractere é um byte, e o ADR-022 vale igual. Cadastro,
  troca, redefinição e contas do ambiente exigem maiúscula (`A` a `Z`), minúscula (`a` a `z`), número
  e símbolo; login e "senha atual" conferem só os caracteres (RS-02, RS-03, RS-32).
- **Alternativas.** Não exigir composição, como recomendam OWASP e NIST: recusada pelo usuário, que em
  2026-12-02 trocou "letra, número e símbolo" pela regra acima. Todo o Unicode: falha em outro aparelho.
- **Consequência.** `Senha123!` passa, e maiúscula e símbolo pesam no celular; o medidor (ADR-032) e o
  aviso de senha vazada (ADR-033) compensam em parte (RR-8). Senha antiga com acento ou espaço não
  entra; sem maiúscula ou símbolo, entra. `ADMIN_SENHA` ou `DEMO_SENHA` fora da regra impede o início (RS-29).
