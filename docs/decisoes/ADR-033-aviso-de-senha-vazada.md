# ADR-033 — Senha vazada ou igual à anterior gera aviso, não bloqueio; a consulta sai do backend

- **Situação:** Aceito (PR de senhas, 2026-12-02), por decisão do usuário, com a redefinição (PS-7); revisto por ele no teste do PR, no mesmo dia: consulta pelo backend, já no cadastro de cidadão (PS-9).
- **Contexto.** O RR-8 aceitava senha vazada por falta de lista. O Pwned Passwords responde por
  k-anonimato: recebe 5 caracteres do SHA-1 da senha e devolve os finais dos hashes com esse começo.
- **Decisão.** Senha achada no serviço, ou igual à anterior (na redefinição, só ao gravar, PS-8),
  gera aviso, e a pessoa decide (RS-47). Ao sair do campo, a tela envia a senha à operação pública
  `POST /api/auth/senha/vazamento` (RS-09); o backend consulta pelo `RestClient` do Spring, com
  `Add-Padding: true` e 2 s de limite, e responde só `vazada`; falha conta como "não vazada". Sem
  limite de uso próprio (RR-20).
- **Alternativas.** Bloquear (NIST, OWASP): travaria quem tem pouca familiaridade digital. Do
  navegador: o serviço veria o IP da pessoa. Dentro do envio do cadastro: o aviso viria com a conta
  já criada. Lista local: arquivo grande a manter. Limite por IP: tiraria o aviso de telecentros.
- **Consequência.** A senha vai uma vez a mais à própria API, por HTTPS e sem log (RS-33). Senha
  vazada é gravada se a pessoa insistir ou o serviço falhar (RR-8). A redefinição gasta um BCrypt a mais.
