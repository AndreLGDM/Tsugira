# 08 — Entrega

Este documento reúne o que o avaliador precisa para conhecer o Tsugira sem ajuda: o endereço do
site de demonstração, os usuários de cada perfil, o roteiro de demonstração (cerca de 10 minutos),
o roteiro de apresentação, o plano B da conta `ADMIN` e o vídeo de demonstração do caminho feliz. A visão geral do projeto está no
[`README.md`](../README.md).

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
([lista](img/fatia6-admin-usuarios-1280.png)), e o vídeo [`video/plano-b-admin.mp4`](video/plano-b-admin.mp4)
(55 s, MP4). O vídeo foi gravado pelo Playwright no ambiente local, com um `ADMIN` de teste definido
só no processo do backend e dados fictícios (`@example.com`). Ele mostra criar a categoria
"Educação financeira", editá-la com motivo, removê-la com motivo, aprovar a organização "Coletivo
Acesso Teste" (com o que foi conferido e uma observação), rejeitar "Grupo Exemplo Sem Contato" com
motivo e o histórico de decisões das organizações. **Limite, dito com honestidade:** o histórico
das alterações de categoria é só gravado; a consulta dele pela interface "fica para depois"
(RF-09). A tela avisa "Fica no histórico das categorias", mas não há tela para ler esse histórico.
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

## Vídeo de demonstração

[`video/demonstracao-caminho-feliz.mp4`](video/demonstracao-caminho-feliz.mp4) (cerca de 3 minutos,
MP4, 1280 px) mostra o caminho feliz de ponta a ponta, com legendas do perfil e da etapa:

1. **Visitante:** página inicial, busca por "curso" e por "mulheres", detalhe de uma oportunidade.
2. **Organização:** cadastro do "Coletivo Fio da Meada" (com CNPJ fictício válido) e o aviso de que
   a organização está em análise.
3. **`ADMIN`:** aprova a organização, marcando o que conferiu (inclusive o CNPJ), e cria a categoria
   "Educação financeira".
4. **Organização:** publica uma oportunidade, com a cidade escolhida na lista do IBGE.
5. **Cidadã:** cria a conta, busca, se inscreve e vê "Minhas inscrições".
6. **Organização:** vê os inscritos e aceita a inscrição; a cidadã vê o aceite.

Foi gravado pelo Playwright no ambiente local (schema `tsugira_test`), com um `ADMIN` de teste e um
e-mail de contato fictício definidos só no processo do backend. Partiu dos dados de demonstração
(UC-34: as oportunidades das buscas e a organização pendente "Coletivo Primeiro Passo") e das seis
categorias iniciais; a organização, a categoria, a oportunidade, a cidadã e a inscrição foram
criadas pela própria interface, com nomes fictícios e e-mails `@example.com`. A oportunidade do
"Coletivo Fio da Meada" não leva o selo "Exemplo fictício" porque o selo acompanha as organizações
da carga de demonstração (RS-56). As senhas aparecem só como pontinhos, e nada do `.env` vai à tela.

## Roteiro de demonstração (cerca de 10 minutos)

Use o site de demonstração ou a instalação local ([README](../README.md#como-rodar)). Todos os
dados são fictícios. As senhas e a conta `ADMIN` chegam pelo formulário de entrega.

1. **Visitante (2 min), sem conta.** Em "Início", abra "Oportunidades para mulheres". Na busca,
   filtre por categoria e por público e digite uma cidade (a lista vem do IBGE). Abra um detalhe.
   Veja "Indicadores" (oportunidades por categoria e por público), "Como funciona" e "Ajuda".
2. **Cidadã (3 min), `marina.demo@example.com`.** Entre, abra uma oportunidade e inscreva-se com
   uma mensagem. Em "Minhas inscrições", edite a mensagem e cancele a inscrição (CRUD de
   `Inscricao`). Tente se inscrever de novo na mesma oportunidade e veja o aviso de repetição.
   Em "Meus dados", veja a troca de senha e a exclusão da conta (não exclua a conta de demonstração).
3. **Organização (3 min), `responsavel.trilha.demo@example.com`.** Em "Minhas oportunidades",
   crie uma oportunidade, edite-a e remova-a (CRUD de `Oportunidade`). Em "Ver inscrições" de uma
   oportunidade, aceite ou recuse uma inscrição. Em "Minha organização", veja o status da
   aprovação. Para ver o fluxo de entrada, crie uma organização nova em "Criar conta" e note que
   ela só publica depois de aprovada.
4. **Administração (2 min), conta `ADMIN`.** Em "Categorias", crie, renomeie (com motivo) e
   remova (com motivo) uma categoria (CRUD de `Categoria`); a remoção é recusada se a categoria
   estiver em uso. Em "Organizações", aprove ou rejeite uma organização pendente e abra o
   histórico de decisões. Em "Usuários", busque e desative uma conta de teste.
5. **Segurança, rápido (opcional).** Sem sessão, abra `/admin/categorias`: a tela pede login. Com
   a conta de cidadã, a mesma rota mostra "sem permissão". No cadastro, tente uma data de
   nascimento de menor de 18 anos e uma senha fraca: as duas são recusadas.

Quem não tiver a conta `ADMIN` segue o passo 4 pelo plano B (vídeo e capturas, acima).

## Roteiro de apresentação

Sequência sugerida, de 8 a 10 minutos, com o tempo de cada bloco.

1. **Problema (1 min).** Quem precisa de documento, orientação jurídica, curso ou renda não sabe
   onde achar o serviço gratuito, e as organizações pequenas não alcançam essas pessoas
   ([`01-visao.md`](01-visao.md#problema)). Dizer que são hipóteses a validar, sem estatística
   inventada.
2. **ODS (1 min).** ODS 10, metas 10.2 e 10.3; ODS 5, meta 5.b. A meta 5.a só como contribuição
   indireta ([`01-visao.md`](01-visao.md#ods-e-metas)).
3. **Solução (2 min).** Catálogo único, busca pública, organizações verificadas, inscrição em
   poucos passos, 18 anos ou mais, sem esporte, saúde nem religião. Os três perfis e os três CRUDs
   ([README](../README.md#funcionalidades)).
4. **Demonstração (3 min).** Um recorte do roteiro acima: visitante busca, cidadã se inscreve,
   organização responde, `ADMIN` aprova uma organização (ao vivo ou pelo vídeo do plano B).
5. **Qualidade e segurança (2 min).** Segurança planejada antes do código (RS-xx em
   [`03-seguranca.md`](03-seguranca.md)); UML como contrato e TDD, com a rastreabilidade em
   [`06-rastreabilidade.md`](06-rastreabilidade.md); cobertura de 98,5 % no backend e 99,03 % no
   frontend ([`07-testes.md`](07-testes.md)); CI com três jobs.
6. **Impacto (1 min).** Mais acesso, mais alcance para organizações pequenas, mais segurança e a
   transparência dos indicadores; a expectativa não é resultado medido. Fechar com os próximos
   passos do [README](../README.md#próximos-passos): uma secretaria como cliente.
