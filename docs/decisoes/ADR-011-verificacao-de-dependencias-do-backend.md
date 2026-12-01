# ADR-011 — Dependências do backend verificadas no CI com OSV-Scanner

- **Situação:** proposta na Fase 2 (2026-12-01); aguarda aprovação do usuário.
- **Contexto.** O job `seguranca` do CI já varre segredos (gitleaks) e as dependências do frontend
  (`npm audit`); faltava o backend. O repositório é privado e não pode haver ferramenta paga.
- **Decisão.** OSV-Scanner (código aberto, mantido pelo Google, com a base pública OSV.dev) no job
  `seguranca`, executado por contêiner como o gitleaks, lendo `backend/pom.xml` com resolução das
  dependências transitivas. Vulnerabilidade conhecida reprova o PR; exceção só com registro no
  arquivo de configuração da ferramenta, com motivo e validade (RS-28). O Dependabot passa a
  cobrir `maven` e `npm` quando os projetos nascerem.
- **Alternativas.** OWASP Dependency-Check: baixa a base inteira do NVD, lento e instável sem
  chave de API, que seria mais um segredo. Revisão de dependências do GitHub: em repositório
  privado exige plano pago. Só os alertas do Dependabot: avisam, mas não reprovam o PR.
- **Consequência.** Nenhuma dependência nova, chave ou conta. A Fase 4 fixa o comando e a versão;
  a primeira fatia valida que a varredura alcança as dependências transitivas do Maven.
