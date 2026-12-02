# ADR-010 — Limite de tentativas de login por e-mail, com estado em memória

- **Situação:** Aceito (Fase 2, 2026-12-01); revisado na fatia 1, 2026-12-01 (teto; ADR-027).
- **Contexto.** Sem limite, a senha de qualquer conta pode ser adivinhada por tentativa. O Spring
  Security não traz esse limite pronto. O sistema roda em uma única instância.
- **Decisão.** Contador próprio, por e-mail normalizado, exista a conta ou não: 5 falhas em 15
  minutos bloqueiam o e-mail por 15 minutos, com 429 e sem conferir a senha; o sucesso zera
  (RS-04). A "senha atual" usa o mesmo contador. Em memória, com teto de 10 000 e-mails: saem as
  vencidas e, no teto, a mais antiga não bloqueada; bloqueio ativo só sai se todas o estiverem.
- **Alternativas.** Por IP: muita gente divide um IP na rede móvel, e o atacante troca de IP.
  Colunas no `Usuario`: só cobrem contas existentes, e o bloqueio revelaria quem tem conta. Tabela
  própria: sobrevive a reinício, mas guarda e-mails de quem nem tem conta. Biblioteca de limite de
  taxa: dependência nova para um contador. Bloqueio definitivo: trava a vítima de vez.
- **Consequência.** Reiniciar zera os contadores, o desenho não serve para mais de uma instância e
  uma enxurrada de e-mails expulsa contagens, não bloqueios (RR-7). Quem erra cinco vezes espera 15 minutos.
