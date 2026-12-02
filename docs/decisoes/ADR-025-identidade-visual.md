# ADR-025 — Identidade visual: azul-petróleo, âmbar e fontes do sistema

- **Situação:** Proposto (Fase 5, fatia 1, 2026-12-01), aguardando o aceite do usuário.
- **Contexto.** O público são adultos em vulnerabilidade, muitos em celular simples: a leitura tem
  de ser fácil, o tom acolhedor e confiável. A skill `react-components` pede que paleta e
  tipografia sejam escolhidas uma vez e não mudem.
- **Decisão.** Azul-petróleo (`#0b5563`, a "ponte") como cor principal e âmbar (`#f0a82b`, o
  amanhecer) só como destaque, sobre fundo neutro frio (`#f3f6f7`) e cartões brancos. Texto
  `#16282d`; erro, sucesso e aviso com texto escuro sobre fundo claro e ícone ou palavra, nunca só
  cor. Fontes do sistema (`Segoe UI`, `Roboto`, `system-ui`), corpo de 18 px, linha 1,55.
  Tudo em variáveis CSS em `frontend/src/styles/variaveis.css`.
- **Alternativas.** Fonte web (ex.: Atkinson Hyperlegible): exigiria pacote npm fora da lista ou
  carregar de terceiros, o que o RS-20 e o RS-28 proíbem, e pesaria em celular simples. Bege com
  terracota e fundo escuro com verde-ácido: padrões genéricos, sem relação com o tema.
- **Consequência.** A aparência da fonte varia por aparelho; o contraste (mínimo 4,5:1) e o
  tamanho são fixos. Mudar a paleta exige novo ADR.
