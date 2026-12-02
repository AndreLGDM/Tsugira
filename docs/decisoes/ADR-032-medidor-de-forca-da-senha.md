# ADR-032 — Medidor de força da senha com zxcvbn-ts, só nas telas que definem senha

- **Situação:** Aceito (PR de senhas, 2026-12-02), por decisão do usuário (PS-6); dicionários, dados pessoais e escala revistos por ele no teste do PR, no mesmo dia (PS-14).
- **Contexto.** A regra do RS-02 aceita senhas fáceis, como `Senha123!`. Medir pede padrões de
  teclado e dicionários de palavras, nomes e senhas comuns, que a plataforma não traz. A senha não
  tem acento: "fácil" vira "facil", que o dicionário pt-br não reconhece (`Facil123@` tinha nota 3).
- **Decisão.** Só no frontend, `@zxcvbn-ts/core` e os pacotes `language-common`, `language-en` e
  `language-pt-br` do mesmo escopo, mais as palavras do pt-br sem acento, derivadas no navegador do
  próprio dicionário ao carregá-lo; nome e e-mail do formulário entram como dados pessoais, que a
  nota penaliza. Nota 0 a 2: fraca; 3: média; 4: forte. Por `import()` dinâmico, só onde a senha é
  definida (cadastros, troca, redefinição). Nada é enviado; quem recusa senha é o RS-02.
- **Alternativas.** Medidor próprio: não reconhece palavra comum. `zxcvbn` original: parado desde
  2017. Lista sem acento versionada: refazer a cada versão. Serviço externo: a senha sairia.
- **Consequência.** Quatro pacotes a vigiar (RS-28). Dicionários grandes, que login e início não
  baixam: até chegarem, o medidor mostra 1 segmento e "fraca", e o formulário funciona sem ele (RS-46).
