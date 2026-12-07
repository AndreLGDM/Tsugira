# UC-29 — Editar categoria

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-09 (CA-2, CA-5, CA-9 a CA-19), RF-10 (CA-3) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-23, RS-49 |
| Endpoint | `PUT /api/categorias/{id}`; depois do 200, `GET /api/categorias` ([UC-09](UC-09-listar-categorias.md)) |
| Perfil | `ADMIN` |
| Página | `AdminCategoriasPage` |

CRUD 1, atualizar. Só o nome muda, com as mesmas regras da criação
([UC-28](UC-28-criar-categoria.md)); o nome novo não pode ser o de **outra** categoria. Como a
oportunidade aponta para a categoria por chave estrangeira, toda oportunidade vinculada passa a
exibir o nome novo, sem outra gravação. A janela repete o aviso de RF-10 / CA-3.

Fatia 3 (decisões do usuário em 2026-12-03, sobre [`cenarios/fatia-3.md`](../../cenarios/fatia-3.md)):

- **Motivo obrigatório (RS-49, RF-09 / CA-11).** O corpo passa a ser `{ nome, motivo }`, no
  `RenomeacaoCategoriaRequest`. O `motivo` é validado como veio, sem aparar nem normalizar, de 10
  a 500 caracteres, e gravado assim. O DTO confere a presença e o teto de 500; o mínimo de 10 é
  conferido no service, para que o motivo vazio responda sempre "Informe o motivo."
  ([`classes.md`](../classes.md#dtos-de-entrada)).
- **Nome normalizado (RS-16, RF-09 / CA-14 e CA-15).** Como na criação: teto de 200 no valor
  bruto, no DTO; depois, `TextoNormalizado.normalizar(nome)` e as regras de vazio, tamanho e
  letra, no service.
- **Mesmo nome (RF-09 / CA-18, CT-2).** Nome normalizado **idêntico** ao gravado, caractere por
  caractere: 200 com a categoria como está, sem gravar e sem registro. Qualquer diferença, mesmo
  só de maiúsculas e minúsculas ("inclusão digital" para "Inclusão digital"), é renomeação: grava
  e registra. A conferência de nome repetido não compara a categoria com ela mesma.
- **Nome repetido pela chave (RF-09 / CA-2, CA-14 e CA-19; decisão do usuário em 2026-12-03,
  depois de testar a fatia).** Com o nome diferente do gravado, o service calcula
  `TextoNormalizado.chaveDeCategoria(nome)` (sem acentos, em minúsculas e só com letras, como em
  [UC-28](UC-28-criar-categoria.md)) e chama `CategoriaRepository.findByChave(chave)`. Três
  resultados: **outra** categoria tem a chave (id diferente), 409 com `Já existe a categoria
  "<nome gravado>".`, com o nome da outra; a chave é da **própria** categoria (o mesmo id: só a
  grafia mudou, como "Inclusão digital" para "InclusaoDigital" ou para "Inclusão digital 2"),
  grava e registra `RENOMEADA`; ninguém tem a chave, grava o nome e a chave novos e registra.
- **Corrida pelo nome (RS-16, RS-23, RF-09 / CA-16).** `saveAndFlush`, e a recusa da chave única
  `uk_categoria_chave` (ou da `uk_categoria_nome`, que continua) vira 409 com "Já existe uma
  categoria com este nome.", a mensagem sem o nome: depois da recusa do banco a transação não
  pode mais ler a categoria existente.
- **Histórico (RS-49, RF-09 / CA-10 e CA-12).** Na mesma transação, um registro `RENOMEADA` em
  `decisao_categoria`, com o nome anterior **lido da categoria**, antes da mudança, o nome novo
  gravado, o motivo, o `usuarioId` da sessão e a data e a hora do `Clock`. Autor, data, ação e
  nome anterior enviados no corpo são ignorados (RS-12).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminCategoriasPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as CategoriaController
    participant S as CategoriaService
    participant RC as CategoriaRepository
    participant RD as DecisaoCategoriaRepository
    participant DB as MySQL
    U->>P: escolhe "Editar", altera o nome, informa o motivo e salva
    P->>A: put("/api/categorias/{id}", dados)
    A->>SEG: PUT /api/categorias/{id}
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizar(id, request, usuarioId)
        alt requisição sem corpo, nome ausente ou com mais de 200 caracteres, motivo ausente, em branco ou com mais de 500 (RS-16, RS-49)
            C-->>A: 400 com campos (sem corpo, 400 no formato padrão, sem campos)
        else DTO válido
            C->>S: atualizar(id, request, usuarioId)
            S->>RC: findById(id)
            RC->>DB: SELECT categoria WHERE id = ?
            alt categoria inexistente
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else categoria encontrada
                S->>S: TextoNormalizado.normalizar(nome)
                S->>S: TextoNormalizado.normalizar(motivo), só para conferir o vazio, depois do mínimo de 10 no valor bruto (o motivo é gravado como veio)
                alt nome normalizado vazio, fora de 3 a 60 caracteres ou sem letra, ou motivo com menos de 10 caracteres no valor bruto, ou motivo normalizado vazio (RS-16, RS-23, RS-49, FV-10)
                    S-->>C: CampoInvalidoException
                    C-->>A: 400 com campos
                else nome normalizado idêntico ao gravado (RF-09 / CA-18)
                    S-->>C: CategoriaResponse, sem gravar e sem registro
                    C-->>A: 200 CategoriaResponse
                else nome diferente do gravado
                    S->>S: TextoNormalizado.chaveDeCategoria(nome)
                    S->>RC: findByChave(chave)
                    RC->>DB: SELECT categoria WHERE chave = ?
                    alt outra categoria, de id diferente, já tem esta chave (RF-09 / CA-19)
                        S-->>C: ConflitoException com o nome da categoria gravada
                        C-->>A: 409
                    else chave livre, ou a chave é da própria categoria e só a grafia mudou
                        S->>RC: saveAndFlush(categoria)
                        RC->>DB: UPDATE categoria SET nome = ?, chave = ? WHERE id = ?
                        alt o banco recusa pela chave única uk_categoria_chave ou uk_categoria_nome (RS-16, RS-23)
                            RC-->>S: DataIntegrityViolationException
                            S-->>C: ConflitoException com a mensagem sem o nome, e a transação é desfeita
                            C-->>A: 409
                        else gravada
                            S->>RD: save(decisaoCategoria)
                            RD->>DB: INSERT decisao_categoria com RENOMEADA, id da categoria, nome anterior, nome novo, motivo, id do ADMIN e data e hora
                            S-->>C: CategoriaResponse
                            C-->>A: 200 CategoriaResponse
                            A-->>P: categoria atualizada
                            P->>A: get("/api/categorias")
                            A-->>P: a lista, em ordem alfabética (UC-09)
                            P-->>U: fecha a janela e mostra "Nome alterado para 'Trabalho e renda'." junto da linha
                        end
                    end
                end
            end
        end
    end
```

Ordem dentro de `CategoriaService.atualizar(id, request, usuarioId)`: `findById` (404); normaliza
o nome; nome vazio; tamanho de 3 a 60; pelo menos uma letra; motivo com menos de 10 caracteres,
contados no valor bruto ("O motivo deve ter de 10 a 500 caracteres."); motivo vazio depois de
`TextoNormalizado.normalizar` ("Informe o motivo."; Fase 7, `/gate`, FV-10 do RS-23); nome idêntico ao gravado (200 sem gravar); `TextoNormalizado.chaveDeCategoria(nome)`; nome repetido
(`findByChave`: presente com id diferente, 409 com o nome da categoria gravada; presente com o
próprio id, segue); `saveAndFlush`, com o nome e a chave (409 com a mensagem sem o nome, se o banco
recusar); registro. Os 400 do service saem por
`CampoInvalidoException`, um campo por resposta: com nome e motivo inválidos ao mesmo tempo, a
resposta traz o do nome. Como o motivo é conferido antes da comparação do nome, renomear para o
mesmo nome sem motivo válido também responde 400.

| Resposta | Quando | Critério |
|---|---|---|
| 200 `CategoriaResponse` | nome alterado, com o nome normalizado, e um registro `RENOMEADA` no histórico; as oportunidades vinculadas passam a exibir o nome novo; a resposta traz só `id` e `nome` | RF-09 / CA-5, CA-10, CA-14, RS-49 |
| 200 `CategoriaResponse` | só a grafia mudou e a chave é a mesma ("inclusão digital" para "Inclusão digital"; "Inclusão digital" para "InclusaoDigital"): `findByChave` devolve a própria categoria, e o service grava e registra `RENOMEADA`, sem 409 | RF-09 / CA-18, CA-19 |
| 200 `CategoriaResponse` | nome normalizado idêntico ao gravado ("Inclusão digital" ou " Inclusão  digital "), com motivo válido: a categoria como está; nada é gravado e o histórico não ganha registro | RF-09 / CA-18, RS-49 |
| 400 `campos.nome` | `nome` ausente, ou vazio depois de normalizado: "Informe o nome da categoria."; mais de 200 caracteres no valor bruto, ou fora de 3 a 60 depois de normalizado: "O nome deve ter de 3 a 60 caracteres."; sem letra: "Escreva o nome com pelo menos uma letra." | RF-09 / CA-15, RS-16 |
| 400 `campos.motivo` | `motivo` ausente, vazio ou só com espaços: "Informe o motivo."; com menos de 10 ou com mais de 500 caracteres no valor bruto ("Mudança"; 501 caracteres; "Nome mais claro." depois de 490 espaços): "O motivo deve ter de 10 a 500 caracteres."; com 10 e com 500, é aceito. Só com U+00A0, que passa no `@NotBlank` (Fase 7, `/gate`; FV-10): de 1 a 9, "O motivo deve ter de 10 a 500 caracteres.", porque o mínimo é conferido antes do vazio; com 10 ou mais, "Informe o motivo."; só com espaços comuns, o `@NotBlank` barra antes, com "Informe o motivo." | RF-09 / CA-11, RS-16, RS-23, RS-49 |
| 400 | requisição sem corpo ou com corpo malformado: formato padrão, sem `campos` | RS-23, RS-49 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-09 / CA-9, RS-10, RS-08 |
| 404 | identificador de categoria que não existe, com o corpo válido no DTO | RF-09 / CA-9, CA-17 |
| 409 | `Já existe a categoria "Inclusão digital".`, com o nome da categoria gravada entre aspas duplas: `findByChave` encontrou **outra** categoria com a mesma chave. Com "Inclusão digital" gravada, renomear outra categoria para "inclusao digital", "Inclusão digital " (ou outra forma com espaço a mais ou caractere invisível), "InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital", "Inclusão digital 2" ou "Inclusão Digital 2026". Não é regra de trecho contido: com "Educação" gravada, renomear outra para "Educação financeira" responde 200 | RF-09 / CA-2, CA-14, CA-19, RS-16 |
| 409 | "Já existe uma categoria com este nome.", sem o nome: o banco recusou a gravação pela chave única (duas renomeações ao mesmo tempo) | RF-09 / CA-16, RS-16, RS-23 |
| 500 | a gravação do registro do histórico falhou: a transação inteira é desfeita e a categoria continua com o nome antigo; corpo no formato padrão, sem detalhe interno | RF-09 / CA-12, RS-23, RS-49 |

Em toda recusa (400, 401, 403, 404, 409), a categoria continua como estava e o histórico não
ganha registro (RF-09 / CA-11, RS-49). Sem versão na categoria: de duas renomeações seguidas da
mesma categoria, vale a última, e as duas ficam no histórico (item 16 de
[`cenarios/fatia-3.md`](../../cenarios/fatia-3.md); RR-24).

Na tela (`AdminCategoriasPage`, fatia 3; itens 1, 3, 5 e 7 a 9 de
[`cenarios/fatia-3.md`](../../cenarios/fatia-3.md)). É apresentação: fica aqui só o que tem texto
ou chamada à API.

| Regra | Como | Critério |
|---|---|---|
| Janela | o mesmo `Modal` da criação, com o título `Editar a categoria "Emprego e renda"`, o aviso de RF-10 / CA-3, o campo "Nome", o aviso "As oportunidades desta categoria vão mostrar o nome novo." e o campo obrigatório "Motivo", com a dica "De 10 a 500 caracteres. Fica no histórico das categorias." | RF-09 / CA-13, RF-10 / CA-3 |
| Validação espelhada | a do nome, como em [UC-28](UC-28-criar-categoria.md), e a do motivo: obrigatório, de 10 a 500 caracteres; com erro, a mensagem aparece junto ao campo e a API não é chamada | RS-17 |
| 400 e 409 | a mensagem da API aparece junto ao campo que ela indica ("Nome" ou "Motivo"; o 409, em "Nome"), com o foco nele; no 409, o texto é o da resposta (`Já existe a categoria "Inclusão digital".` ou, na corrida, "Já existe uma categoria com este nome."), exibido como texto | RF-09 / CA-2, CA-11, CA-15, CA-16, CA-19, RS-20 |
| Sucesso | a página pede a lista de novo e mostra `Nome alterado para "Trabalho e renda".` num `Toast` no lugar, junto da linha, com o foco no "Editar" dela | RF-09 / CA-5 |
| 404 | a janela mostra `A categoria "Educação financeira" não existe mais. Ela pode ter sido removida há pouco.`; ao fechar, a página pede a lista de novo e o foco vai para o título da página | RF-09 / CA-17 |
| Falha de rede, 5xx ou 20 s sem resposta | a página pede a lista de novo e a janela mostra que não foi possível confirmar a alteração, pedindo para conferir na lista antes de tentar de novo | RF-09 / CA-16, RNF-10 / CA-16 |

O nome e o motivo são texto escrito pelo `ADMIN`: o nome é exibido como texto, nunca como HTML
(RS-20), e o motivo não aparece em nenhuma resposta nem tela desta fatia (RS-49).
