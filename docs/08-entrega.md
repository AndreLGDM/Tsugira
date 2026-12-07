# 08 — Entrega

> **Situação:** esqueleto. Este documento é escrito na Fase 8 na etapa de documentação e entrega.
> A parte abaixo, do site publicado, já vale.

## Site de demonstração

**Endereço:** <https://tsugira.netlify.app>

É um **site de demonstração**, no ar só durante a avaliação: as oportunidades e as contas são
fictícias e não se deve cadastrar dado real. O passo a passo da publicação está em
[`09-publicacao.md`](09-publicacao.md).

### Roteiro curto para o avaliador

As senhas e a credencial da conta `ADMIN` chegam pelo formulário de entrega, nunca por este
repositório. Os e-mails de demonstração, um por perfil:

| Perfil | E-mail | O que ver |
|---|---|---|
| Visitante | sem conta | lista e detalhe de oportunidades, filtros e a página "Ajuda" |
| Cidadã | `marina.demo@example.com` | inscrição em oportunidade e acompanhamento |
| Organização (4 contas) | `responsavel.trilha.demo@example.com`, `responsavel.rede.demo@example.com`, `responsavel.primeiropasso.demo@example.com`, `responsavel.novorumo.demo@example.com` | cadastro e edição de oportunidades da própria organização |
| `ADMIN` | enviado pelo formulário | verificação de organizações, CRUD de categorias e lista de usuários |

**Conta `ADMIN` do site publicado** (decisão 7 da publicação, mantida na Fase 7 / F7-4 de
[`cenarios/fase-7.md`](cenarios/fase-7.md)): a credencial vai ao avaliador **só pelo formulário de
entrega**, para ele operar o CRUD de categorias pela interface; ela nunca entra no repositório nem
é compartilhada de outro jeito. **Plano B**, se o acesso falhar: as capturas do ADMIN operando
o CRUD de categorias ([lista](img/fatia3-lista-360.png), [criada](img/fatia3-criada-1280.png),
[janela de remoção](img/fatia3-remover-janela-1280.png)), a verificação de organizações
([lista](img/fatia6-admin-organizacoes-1280.png)) e a lista de usuários
([lista](img/fatia6-admin-usuarios-1280.png)); o vídeo da demonstração entra nesta seção na Fase 8.
**Depois da avaliação**, o responsável troca a senha do ADMIN pela tela "Meus dados" do site
publicado: a variável `ADMIN_SENHA` só é lida quando a conta é criada, e trocá-la no Northflank
não muda a senha de uma conta que já existe (FV-9 em [`03-seguranca.md`](03-seguranca.md)).

O envio de e-mail para `example.com` é descartado de propósito (ADR-041): o link de nova senha só
chega a uma caixa real, cadastrada pelo próprio avaliador.

### Contrato da API

O contrato OpenAPI está em [`openapi.json`](openapi.json), gerado a partir do código por um teste
(`ContratoOpenApiExportadoTest`) que falha se o arquivo ficar desatualizado. O site publicado não
serve o contrato nem o Swagger ([ADR-023](decisoes/ADR-023-openapi-so-o-documento-e-publico.md),
revisto em 2026-12-05); localmente, `mvn spring-boot:run` com o perfil `dev` abre a interface em
`/swagger-ui.html`.

Vai conter, na Fase 8: roteiro de demonstração e de apresentação do projeto.
