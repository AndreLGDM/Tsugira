# ADR-033 — Senha vazada ou igual à anterior gera aviso, não bloqueio; a consulta sai do backend

- **Situação:** Aceito (PR de senhas, 2026-12-02), por decisão do usuário, com a redefinição (PS-7); revisto por ele no teste do PR, no mesmo dia: consulta pelo backend, já no cadastro de cidadão (PS-9), também na pausa da digitação (PS-16), com nova tentativa depois de falha (PS-17) e 503 na queda do serviço (PS-19); RR-21 aceito por ele.
- **Contexto.** O RR-8 aceitava senha vazada por falta de lista. O Pwned Passwords responde por
  k-anonimato: recebe 5 caracteres do SHA-1 da senha e devolve os finais dos hashes com esse começo.
- **Decisão.** Senha achada no serviço, ou igual à anterior (na redefinição, só ao gravar, PS-8),
  gera aviso em balão, e a pessoa decide (RS-47). Com a senha na regra, 500 ms após a última tecla
  ou ao sair do campo, a tela a envia à operação pública `POST /api/auth/senha/vazamento` (RS-09),
  uma vez por senha; se o pedido falhar, mais uma (mapa só em memória, só com respostas, PS-17). O backend consulta pelo
  `RestClient` do Spring, com `Add-Padding: true` e 2 s de limite, e responde só `vazada`; serviço sem resposta, fora do formato ou com status diferente de 200 vira 503 com mensagem fixa, sem dados (PS-19). Sem limite (RR-20).
- **Alternativas.** Bloquear (NIST, OWASP): travaria quem tem pouca familiaridade digital. Do
  navegador: o serviço veria o IP da pessoa. No envio do cadastro: o aviso viria com a conta criada.
  Só ao sair do campo: aviso tardio. Lista local: arquivo grande. Limite por IP: corta telecentros. Falha sem nova tentativa: um tropeço da rede tira o aviso; sem teto: insiste com o serviço fora do ar. Queda como "não vazada" (como era): a tela a guardaria como resposta e não tentaria de novo.
- **Consequência.** A senha, e as anteriores dentro da regra, vão à API por HTTPS e sem log (RS-33);
  o serviço vê prefixos de senhas parecidas (RR-21, aceito); vazada pode ser gravada (RR-8); um BCrypt a mais na redefinição.
