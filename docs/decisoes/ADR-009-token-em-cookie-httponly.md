# ADR-009 — O token fica em cookie `HttpOnly`, fora do alcance do JavaScript

- **Situação:** proposta na Fase 2 (2026-12-01); aguarda aprovação do usuário (pergunta PA-1).
- **Contexto.** XSS é script de terceiro rodando na página; CSRF é outro site disparando
  requisição com a credencial que o navegador anexa sozinho. Cada opção expõe a um deles.
- **Decisão.** Cookie `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/api`, com a duração do token
  (RS-07), com frontend e API no mesmo host: proxy do Vite no desenvolvimento, mesma origem na
  implantação (RS-24). XSS: o script não copia o token, mas ainda age enquanto a página está
  aberta. CSRF: o cookie vai sozinho; o risco é fechado por `SameSite=Strict`, pela proteção CSRF
  do Spring Security (cookie `XSRF-TOKEN` e cabeçalho `X-XSRF-TOKEN`, RS-08) e por CORS (RS-24).
- **Alternativas.** `localStorage` ou `sessionStorage` com cabeçalho `Authorization`: sem CSRF e
  mais simples, mas qualquer XSS copia o token e o usa de outra máquina até vencer. Só em memória:
  sem CSRF, mas a sessão cai a cada recarga; evitar isso pede um cookie, e o CSRF volta.
- **Consequência.** O frontend nunca vê o token: recupera a sessão consultando os próprios dados
  e envia o cabeçalho CSRF. Em hosts diferentes, o cookie não é enviado nem o token CSRF é lido.
