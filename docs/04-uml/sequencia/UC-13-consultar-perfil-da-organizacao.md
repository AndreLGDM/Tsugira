# UC-13 — Consultar o perfil da organização

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-07 (CA-1, CA-7, CA-9), RF-08 (CA-4), RF-11 (CA-9, só na tela) |
| Segurança | RS-06, RS-09, RS-10, RS-11, RS-13, RS-22, RS-52, RS-57 |
| Endpoint | `GET /api/organizacoes/minha` |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhaOrganizacaoPage`; também `OportunidadeFormPage`, em "Nova oportunidade" (fatia 4) |

O responsável vê os dados da organização, o status e, se foi rejeitada, o motivo. A rota não
recebe id: a organização é sempre a do usuário da sessão (RS-11, caso d). Ver o próprio perfil
continua permitido à organização `PENDENTE` ou `REJEITADA` (RS-13). **Fatia 6 (RS-52, RF-07 /
CA-7):** o `OrganizacaoResponse` traz também `cnpj`, o valor normalizado gravado, ou nulo; como a
rota só devolve a organização da sessão, o número chega só à própria organização. A
`MinhaOrganizacaoPage` o mostra formatado no campo "CNPJ (opcional)" (`formatarCnpj`, de
`cnpj.js`: `11222333000181` vira `11.222.333/0001-81`). Nenhuma chamada nova.

**Cidade pela lista do IBGE (2026-12-06; RS-57, RF-07 / CA-9).** O `OrganizacaoResponse` traz
`cidadeForaDaLista`, calculada no servidor a cada resposta por `Organizacao.cidadeForaDaLista()`:
verdadeira quando a organização tem cidade e não tem `codigoIbge` (dado antigo que a migração não
casou), falsa nos demais casos. A leitura não corrige nem grava nada, e o código do IBGE não sai
na resposta (IB-5). Com a marca verdadeira, a `MinhaOrganizacaoPage` mostra os avisos de RF-07 /
CA-9 ([UC-14](UC-14-editar-perfil-da-organizacao.md)). Nenhuma chamada nova no diagrama.

Planejamento das lacunas (2026-12-02). Com o `status` da resposta, a página mostra no topo o aviso
de organização ainda não aprovada (RF-11 / CA-9, fatia 2). A `OportunidadeFormPage`, ao abrir
"Nova oportunidade", faz **esta mesma chamada** e, se a organização não está `APROVADA`, mostra o
mesmo aviso no lugar do formulário, sem nenhum campo (fatia 4, [UC-15](UC-15-criar-oportunidade.md)).
Não há endpoint novo: o aviso é só da tela, e quem barra a publicação continua sendo o 403 do
`POST /api/oportunidades` (RF-11 / CA-2, RS-13).

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as MinhaOrganizacaoPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant DB as MySQL
    U->>P: abre o perfil da organização (ou "Nova oportunidade", na OportunidadeFormPage)
    P->>A: get("/api/organizacoes/minha")
    A->>SEG: GET /api/organizacoes/minha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: buscarMinha(usuarioId)
        C->>S: buscarMinha(usuarioId)
        S->>RO: findByUsuarioId(usuarioId)
        RO->>DB: SELECT organizacao WHERE usuario_id = ?
        S-->>C: OrganizacaoResponse
        C-->>A: 200 OrganizacaoResponse
        A-->>P: organização
        alt status PENDENTE (RF-11 / CA-9)
            P-->>U: aviso de organização em análise, sem envio de e-mail
        else status REJEITADA (RF-11 / CA-9)
            P-->>U: aviso de organização não aprovada, com o motivo logo abaixo e o link "Ajuda"
        end
        P-->>U: nome, descrição, cidade, UF, link, status e motivo da rejeição, e, na OportunidadeFormPage, o formulário só com APROVADA
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre que a sessão é de `ORGANIZACAO`: dados, `status` e `motivoRejeicao`. Desde os cenários da fatia 2, o `OrganizacaoResponse` traz também `editadoEm` (nulo se o perfil nunca foi editado) e `ultimaDecisao`, que aqui vem sempre nula: só a lista do `ADMIN` e a consulta de análise a preenchem (RS-22, RS-48). A tela não mostra nenhum dos dois | RF-07 / CA-1, RF-08 / CA-4 |
| 200 (cidade do IBGE) | a organização com "Recif", `PE` e sem código vem com `cidadeForaDaLista: true`; a que tem código, com `false`. Nenhuma das duas traz o código | RF-07 / CA-9, RS-22, RS-57 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-06, RS-10 |

Com a organização `APROVADA`, a página mostra o campo do nome bloqueado, com a explicação "O nome
não pode ser alterado depois da aprovação." (RF-07 / CA-6, RS-35). A resposta só tem dados da
organização, nenhum do responsável (RS-22).

Na tela, sem mudar a chamada:

| Regra | Como | Critério | Onde |
|---|---|---|---|
| Aviso em "Minha organização" | `Alert` no topo da `MinhaOrganizacaoPage`: `PENDENTE`, "Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado nesta página: não enviamos aviso por e-mail."; `REJEITADA`, "Sua organização não foi aprovada. Veja o motivo abaixo, corrija os dados e salve para pedir uma nova análise. Se discordar do motivo, fale com a equipe pela página Ajuda.", com "Ajuda" como link para `/ajuda` ([UC-42](UC-42-consultar-ajuda.md)) e o motivo da rejeição logo abaixo; `APROVADA`, sem aviso | RF-11 / CA-9, RF-07 / CA-1 | fatia 2 (o link "Ajuda" funciona desde o PR 4, que cria a página) |
| Aviso em "Nova oportunidade" | a `OportunidadeFormPage` mostra **no lugar** do formulário, sem nenhum campo: `PENDENTE`, "Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado em Minha organização: não enviamos aviso por e-mail."; `REJEITADA`, "Sua organização não foi aprovada. Veja o motivo em Minha organização, corrija os dados e salve para pedir uma nova análise."; nos dois, "Minha organização" é link para `/minha-organizacao` | RF-11 / CA-9 | fatia 4 |
| Carregando e erro | "Carregando..." enquanto a resposta não chega; erro de rede ou 5xx, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de novo" | RNF-10 / CA-8 | fatia 2 |
