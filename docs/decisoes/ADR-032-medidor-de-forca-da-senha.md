# ADR-032 — Medidor de força da senha com zxcvbn-ts, só nas telas que definem senha

- **Situação:** Aceito (PR de senhas, 2026-12-02); medidor, biblioteca e escopo decididos pelo usuário (PS-6).
- **Contexto.** A regra do RS-02 aceita senhas fáceis de adivinhar, como `Senha123!`. Um medidor
  mostra isso enquanto a pessoa digita, mas medir de verdade pede padrões de teclado e dicionários
  de palavras, nomes e senhas comuns em português: a plataforma não os traz, e não cabem em poucas linhas.
- **Decisão.** Só no frontend, `@zxcvbn-ts/core`, `@zxcvbn-ts/language-common` e
  `@zxcvbn-ts/language-pt-br`, por `import()` dinâmico só onde a senha é definida (os dois cadastros,
  troca e redefinição): o Vite os põe em arquivos à parte, do próprio site, que login e início não
  baixam. O cálculo roda no navegador e nada é enviado; o medidor só informa, quem recusa é o RS-02.
- **Alternativas.** Medidor próprio por tamanho e tipos de caractere: não reconhece palavra comum
  nem sequência de teclado. `zxcvbn` original: parado desde 2017 e sem português. Serviço externo:
  a senha sairia do navegador.
- **Consequência.** Três dependências a vigiar (Dependabot e `npm audit`, RS-28). Os dicionários são
  grandes: até chegarem, o medidor fica vazio, e o formulário funciona sem ele (RS-46).
