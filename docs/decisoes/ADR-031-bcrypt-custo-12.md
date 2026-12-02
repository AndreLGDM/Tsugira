# ADR-031 — BCrypt com custo 12, sem regravar os hashes antigos

- **Situação:** Aceito (PR de senhas, 2026-12-02); custo decidido pelo usuário, sem regravação por decisão técnica (PS-1).
- **Contexto.** O RS-01 pedia custo 10, o padrão do `BCryptPasswordEncoder`. Cada ponto a mais
  dobra o trabalho de quem tenta descobrir senhas a partir de um hash vazado, e também o de cada
  login. Já existem hashes de custo 10: contas de teste e o `ADMIN` da máquina local.
- **Decisão.** O codificador grava com custo 12 (RS-01). Ao conferir, o BCrypt lê o custo do
  próprio hash, e o de custo menor continua valendo. Não há regravação no login: o provedor padrão
  só regrava quando existe um `UserDetailsPasswordService`, e o projeto não define um. O hash
  antigo muda quando a pessoa troca ou redefine a senha.
- **Alternativas.** Custo 10: um quarto do trabalho para o atacante. Custo 14: perto de 1,5 s por
  login. Regravar no login: escrita no banco durante a autenticação, para proteger só contas de teste.
- **Consequência.** Login, cadastro e troca gastam cerca de quatro vezes mais processamento (de
  perto de 100 ms para perto de 400 ms; ADR-027), inclusive o login de e-mail sem conta; o volume
  continua no RR-3. A suíte de testes fica mais lenta. O `ADMIN` local fica com custo 10 até trocar.
