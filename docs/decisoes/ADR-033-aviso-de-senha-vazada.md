# ADR-033 — Senha vazada ou igual à anterior gera aviso, não bloqueio

- **Situação:** Aceito (PR de senhas, 2026-12-02), por decisão do usuário, com a redefinição (PS-7); fatia 6.
- **Contexto.** O RR-8 aceitava senha vazada por falta de lista. O serviço Pwned Passwords responde
  por k-anonimato: recebe os 5 primeiros caracteres do SHA-1 da senha e devolve os finais de todos
  os hashes vazados com esse começo; a comparação é feita do lado do Tsugira.
- **Decisão.** No cadastro, na troca e na redefinição, senha achada no serviço, ou igual à anterior
  (na redefinição, conferida contra o hash só no envio que grava a senha, PS-8), gera aviso, e a
  pessoa decide se continua (RS-47). Sem resposta em 2 s, segue sem aviso. A senha e o hash inteiro
  não saem do sistema. O diagrama da fatia 6 decide se a consulta sai do backend ou do navegador.
- **Alternativas.** Bloquear, como pedem NIST e OWASP: o usuário preferiu não travar quem tem pouca
  familiaridade digital. Lista local: arquivo grande a manter. Não consultar: RR-8 inteiro.
- **Consequência.** Senha vazada ainda é gravada se a pessoa insistir ou se o serviço não responder
  (RR-8 revisto). A redefinição gasta uma conferência BCrypt a mais. Do navegador, o serviço veria o
  IP da pessoa, e o aviso de privacidade teria de citá-lo; do backend, vê só o servidor.
