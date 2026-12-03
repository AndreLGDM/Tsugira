# UC-14 — Editar o perfil da organização

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-07 (CA-2 a CA-6); RNF-10 (CA-15), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-15, RS-16, RS-17, RS-21, RS-35 |
| Endpoint | `PUT /api/organizacoes/minha` |
| Perfil | `ORGANIZACAO`, em qualquer status |
| Página | `MinhaOrganizacaoPage` |

O responsável corrige os dados da organização. O `OrganizacaoRequest` não tem `status`: se o
corpo o trouxer, é ignorado, e nenhum caminho daqui leva a `APROVADA` (RF-07 / CA-5, RS-12,
RS-15). O tratamento do nome depende do status lido do banco
([RS-35](../../03-seguranca.md#rs-35)): `PENDENTE` ou `REJEITADA` pode mudar o nome; `APROVADA`
que envia um nome diferente do gravado tem a requisição inteira recusada. A organização
`REJEITADA` que salva volta para `PENDENTE`, com o motivo apagado; a `APROVADA` continua aprovada,
sem nova análise (P-7).

Link completado na tela (fatia 2, decisão do usuário em 2026-12-03;
[ADR-034](../../decisoes/ADR-034-link-completado-na-tela.md), RS-21). O campo do link segue a
regra do [UC-02](UC-02-cadastrar-organizacao.md): ao sair dele e no envio, `completarLink` e
`validarLink`, de `src/link.js` ([contrato](../classes.md#regra-do-link-no-frontend)); o link
recusado na tela não chega à API. O servidor não completa nada e responde 400 em `campos.link`
com a mesma mensagem que a tela daria.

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
    U->>P: altera os dados e salva
    P->>P: completarLink(link) e validarLink(link completado), como ao sair do campo do link (UC-02)
    alt link recusado na tela, depois de completado (RS-17, RS-21)
        P-->>U: "Endereços com http:// não são aceitos. Use um que comece com https://." (começa com http://) ou "Digite um endereço válido, como https://exemplo.org." (os demais), junto ao campo, sem chamar a API
    else link vazio ou aceito na tela
    P->>A: put("/api/organizacoes/minha", dados), com o link completado
    A->>SEG: PUT /api/organizacoes/minha
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizarMinha(request, usuarioId)
        alt campos fora das regras ou link recusado pelo LinkValidoValidator (RS-16, RS-21)
            C-->>A: 400 com campos (em campos.link, a mensagem do LinkValidoValidator)
        else DTO válido
            C->>S: atualizarMinha(request, usuarioId)
            S->>RO: findByUsuarioId(usuarioId)
            RO->>DB: SELECT organizacao WHERE usuario_id = ?
            alt status APROVADA e nome diferente do gravado (RS-35)
                S-->>C: CampoInvalidoException("nome")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "O nome não pode ser alterado depois da aprovação."
            else status REJEITADA
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET dados, status = PENDENTE, motivo_rejeicao = NULL
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização
                P-->>U: Toast "Dados enviados para nova análise.", sem tirar o foco do lugar (RNF-10 / CA-15)
            else status PENDENTE, ou APROVADA com o mesmo nome
                S->>RO: save(organizacao)
                RO->>DB: UPDATE organizacao SET dados, sem mudar o status
                S-->>C: OrganizacaoResponse
                C-->>A: 200 OrganizacaoResponse
                A-->>P: organização
                P-->>U: Toast "Dados atualizados.", sem tirar o foco do lugar (RNF-10 / CA-15)
            end
        end
    end
    end
```

O `else` da conferência do link na tela abre antes do envio e fecha no `end` final: tudo o que
está entre os dois só acontece com o link vazio ou aceito na tela. O ramo da API "link recusado
pelo LinkValidoValidator" continua valendo para quem chama a API sem a tela.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | `APROVADA` com o mesmo nome: os demais campos mudam e o status continua `APROVADA` | RF-07 / CA-2, CA-6, RS-35 |
| 200 | `REJEITADA`: os dados mudam e o status volta para `PENDENTE` | RF-07 / CA-3, RS-15 |
| 200 | `PENDENTE`: os dados mudam, inclusive o nome; `status` no corpo não tem efeito | RF-07 / CA-5, RS-12 |
| 400 `campos` | nome vazio ou outro campo fora das regras; nada muda | RF-07 / CA-4, RS-16 |
| 400 `campos.link` | o link começa com `http://`: "Endereços com http:// não são aceitos. Use um que comece com https://."; qualquer outro que não é endereço completo com `https://`, inclusive o sem esquema (`exemplo.org`, que o servidor não completa) e o que tem `@` antes da primeira `/` depois de `https://` (LK-4): "Digite um endereço válido, como https://exemplo.org."; nada muda | RF-07 (regra "Link"), RS-21 |
| 400 `campos.nome` | `APROVADA` com outro nome: "O nome não pode ser alterado depois da aprovação."; nem o nome nem a descrição mudam | RF-07 / CA-6, RS-35 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN`; ou sem o token CSRF | RS-10, RS-08 |

A página decide entre "Dados enviados para nova análise." e "Dados atualizados." comparando o
status que tinha antes de salvar com o da resposta. Desde 2026-12-03 (decisão do usuário, RNF-10 /
CA-15), as duas aparecem num `Toast`, o aviso passageiro
([contrato](../classes.md#componentes-reutilizáveis)): anunciado por leitor de tela, sem tirar o
foco do lugar, fechado sozinho em 5 segundos ou por "Fechar aviso". As mensagens de erro continuam
junto ao campo ou no `Alert`, com o foco (RNF-10 / CA-4).

Na tela (`MinhaOrganizacaoPage`, fatia 2), o campo do link se comporta como na linha "Link
completado" da tabela "Na tela" do [UC-02](UC-02-cadastrar-organizacao.md): completa ao sair do
campo e no envio, mostra a mensagem junto ao campo sem chamar a API e deixa o texto recusado como
foi digitado (RS-21).
