# ADR-021 — Um filtro garante o cookie `XSRF-TOKEN` desde a primeira resposta

- **Situação:** Proposto (Fase 4, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** O RS-08 usa o arranjo de página única do Spring Security 7 (`csrf().spa()`). Nele
  o token é carregado sob demanda: um `GET` não grava o cookie se nada ler o token (conferido no
  código-fonte da 7.0.x). O diagrama da Fase 3 supunha o cookie já na primeira resposta.
- **Decisão.** `CsrfCookieFilter`, um `OncePerRequestFilter` registrado logo depois do
  `CsrfFilter` e antes da leitura da sessão, lê `CsrfToken.getToken()` em toda requisição: quem
  chega sem o cookie o recebe na resposta, mesmo em um 401. É a solução da documentação do
  Spring Security. Não há endpoint novo nem rota dispensada: RS-08 e RS-09 não mudam.
- **Alternativas.** Endpoint `GET /api/csrf`: operação pública fora da lista do RS-09. O
  `apiClient` repetir a escrita depois de um 403: o primeiro envio de todo formulário falharia.
- **Consequência.** O token não é trocado ao entrar nem ao sair (login e logout são controllers
  próprios) e não é ligado à sessão; quem segura um pedido forjado é também o cookie de sessão
  `SameSite=Strict` e o CORS de uma origem (RS-07, RS-24). Classe nova, sem método público.
