# ADR-035 — Publicação numa máquina virtual da Oracle Cloud, plano Always Free

- **Situação:** Substituído pelo ADR-037 em 2026-12-03 (o cadastro na Oracle no Brasil exige CNPJ). Era: aceito por decisão do usuário em 2026-12-03.
- **Contexto.** O cookie de sessão exige que frontend e API fiquem no mesmo host (ADR-009). A publicação precisa ser gratuita até a avaliação e depois dela.
- **Decisão.** Uma máquina virtual Always Free da Oracle Cloud roda backend, MySQL e frontend juntos, no mesmo endereço e com HTTPS.
  A infraestrutura é configurada pelo servidor MCP oficial da Oracle (`oci-cloud-mcp-server`, via `uvx`), autenticado por `~/.oci/config`. Nenhum MCP de terceiros.
  Java, MySQL, HTTPS e deploy são configurados dentro da máquina por SSH, com permissão do usuário a cada passo.
  Antes de criar qualquer recurso, a criação é confirmada com o usuário e se confere que o recurso está dentro do Always Free.
  O e-mail da recuperação de senha usa SMTP real configurado no `.env`. No desenvolvimento, o link sai no console.
  O cadastro na Oracle fica por conta do usuário.
- **Alternativas descartadas.** Netlify + Railway: o Railway passa a ser pago depois de 30 dias. Render + TiDB: o serviço dorme sem uso, e o TiDB é só parcialmente compatível com MySQL. GitHub Pages: não tem backend nem proxy, o que quebra o cookie no mesmo host.
- **Consequência.** Um único servidor para manter, sem custo. A Fase 8 inclui um roteiro de publicação passo a passo e o `.env` de produção, que fica fora do repositório.
