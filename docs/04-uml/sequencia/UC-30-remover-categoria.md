# UC-30 — Remover categoria

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-09 (CA-6 a CA-13, CA-17, CA-20) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-23, RS-49 |
| Endpoint | `POST /api/categorias/{id}/remocao`; depois do 204, `GET /api/categorias` ([UC-09](UC-09-listar-categorias.md)) |
| Perfil | `ADMIN` |
| Página | `AdminCategoriasPage` |

CRUD 1, remover. A categoria só é removida se nenhuma oportunidade apontar para ela. A
conferência conta **toda** oportunidade vinculada, inclusive a que foi removida: a remoção de
oportunidade é só uma marca e a linha continua ligada à categoria
([ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). A janela de remover é
a própria confirmação, sem segunda janela; "Cancelar" e `Esc` não chamam a API (RF-09 / CA-6,
CA-8; texto da janela revisto pelo usuário em 2026-12-03, depois de testar a fatia).

Fatia 3 (decisões do usuário em 2026-12-03, sobre [`cenarios/fatia-3.md`](../../cenarios/fatia-3.md)):

- **Rota nova (RS-49, CT-1).** A remoção leva um motivo, e por isso é
  `POST /api/categorias/{id}/remocao`, com `{ "motivo": "..." }` no corpo JSON, no
  `RemocaoCategoriaRequest`, respondendo 204. **`DELETE /api/categorias/{id}` deixa de existir**:
  nenhum método do `CategoriaController` atende esse verbo, e o Spring MVC responde 405, em
  `application/problem+json`, sem remover nada. O frontend chama `post`, e não `delete`. O caminho
  novo tem regra de perfil própria no `SecurityConfig` (RS-10).
- **Motivo obrigatório (RS-49, RF-09 / CA-11).** Validado como veio, sem aparar nem normalizar, de
  10 a 500 caracteres, e gravado assim. O DTO confere a presença e o teto de 500; o mínimo de 10
  é conferido no service ([`classes.md`](../classes.md#dtos-de-entrada)).
- **Histórico (RS-49, RF-09 / CA-10 e CA-12).** Na mesma transação que apaga a categoria, um
  registro `REMOVIDA` em `decisao_categoria`, com o nome anterior **lido da categoria**, o motivo,
  o `usuarioId` da sessão e a data e a hora do `Clock`, sem nome novo. O registro não tem chave
  estrangeira para `categoria`: ele e os anteriores da mesma categoria continuam guardados e
  iguais depois que a linha dela é apagada.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminCategoriasPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as CategoriaController
    participant S as CategoriaService
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant RD as DecisaoCategoriaRepository
    participant DB as MySQL
    U->>P: escolhe "Remover" em uma categoria
    P-->>U: janela Remover a categoria "Educação financeira"?, com a consequência, o campo "Motivo" em foco e os botões "Remover categoria" e "Cancelar"
    alt escolhe "Cancelar" ou aperta Esc
        P-->>U: fecha a janela, sem chamar a API
    else informa o motivo e escolhe "Remover categoria"
        P->>A: post("/api/categorias/{id}/remocao", dados)
        A->>SEG: POST /api/categorias/{id}/remocao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil diferente de ADMIN (RS-10)
            SEG-->>A: 403
        else autorizado
            SEG->>C: remover(id, request, usuarioId)
            alt requisição sem corpo, ou motivo ausente, em branco ou com mais de 500 caracteres (RS-16, RS-49)
                C-->>A: 400 com campos (sem corpo, 400 no formato padrão, sem campos)
            else DTO válido
                C->>S: remover(id, request, usuarioId)
                S->>RC: findById(id)
                RC->>DB: SELECT categoria WHERE id = ?
                alt categoria inexistente
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                    A-->>P: erro 404
                    P-->>U: "A categoria 'Educação financeira' não existe mais. Ela pode ter sido removida há pouco."
                else motivo com menos de 10 caracteres no valor bruto, ou, depois de TextoNormalizado.normalizar(motivo), vazio (RS-16, RS-23, RS-49, FV-10)
                    S-->>C: CampoInvalidoException
                    C-->>A: 400 com campos
                else categoria encontrada e motivo válido
                    S->>ROP: existsByCategoriaId(id)
                    ROP->>DB: SELECT oportunidade WHERE categoria_id = ?
                    alt há oportunidade vinculada, mesmo removida
                        S-->>C: ConflitoException
                        C-->>A: 409
                        A-->>P: erro 409
                        P-->>U: "Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. Se o nome não serve mais, edite a categoria."
                    else nenhuma oportunidade vinculada
                        S->>RC: delete(categoria)
                        S->>RC: flush()
                        RC->>DB: DELETE categoria WHERE id = ?
                        alt o banco recusa por fk_oportunidade_categoria: uma oportunidade foi publicada na categoria no mesmo instante (RF-09 / CA-20, RS-23)
                            S-->>C: ConflitoException, com a mesma mensagem do ramo acima
                            C-->>A: 409
                            Note over S,DB: nada é apagado e o histórico não ganha registro
                        else apagada
                            S->>RD: save(decisaoCategoria)
                            RD->>DB: INSERT decisao_categoria com REMOVIDA, id da categoria, nome anterior, motivo, id do ADMIN e data e hora
                            S-->>C: concluído
                            C-->>A: 204
                            A-->>P: removida
                            P->>A: get("/api/categorias")
                            A-->>P: a lista, já sem a categoria (UC-09)
                            P-->>U: fecha a janela e mostra "Categoria 'Educação financeira' removida." no lugar da linha
                        end
                    end
                end
            end
        end
    end
```

Ordem dentro de `CategoriaService.remover(id, request, usuarioId)`: `findById` (404); motivo com
menos de 10 caracteres, contados no valor bruto (400, por `CampoInvalidoException`, campo
`motivo`, "O motivo deve ter de 10 a 500 caracteres."); motivo vazio depois de
`TextoNormalizado.normalizar` (400, campo `motivo`, "Informe o motivo."; Fase 7, `/gate`, FV-10 do
RS-23); `OportunidadeRepository.existsByCategoriaId` (409); `delete` e `flush`; registro.

**Fatia 4 (RF-09 / CA-20, RS-23; item 26 de [`cenarios/fatia-4.md`](../../cenarios/fatia-4.md)).**
Desde que as organizações publicam, uma oportunidade pode nascer na categoria entre o
`existsByCategoriaId` e o `delete`. Por isso o `DELETE` é enviado ao banco **dentro** da
operação, com o `flush()` herdado do `JpaRepository`, logo depois do `delete(categoria)` e antes
do registro: a recusa da chave estrangeira `fk_oportunidade_categoria` aparece ali, como
`DataIntegrityViolationException`, e o service a converte em `ConflitoException` com a mensagem de
RF-09 / CA-7, a mesma do ramo do `existsByCategoriaId`. A resposta é 409, nunca 500; a categoria
continua existindo e o histórico não ganha registro `REMOVIDA`. Sem o `flush`, a recusa só
apareceria no fim da transação, fora do service, e sairia como 500. O lado da publicação está em
[UC-15](UC-15-criar-oportunidade.md) e [UC-17](UC-17-editar-oportunidade.md) (RF-11 / CA-14).

| Resposta | Quando | Critério |
|---|---|---|
| 204 | categoria sem oportunidades e motivo válido: a linha é apagada e o histórico ganha um registro `REMOVIDA`; sem corpo; `GET /api/categorias` deixa de trazê-la | RF-09 / CA-6, CA-10, RS-49 |
| 400 `campos.motivo` | `motivo` ausente, vazio ou só com espaços: "Informe o motivo."; com menos de 10 ou com mais de 500 caracteres no valor bruto: "O motivo deve ter de 10 a 500 caracteres."; com 10 e com 500, é aceito. Só com U+00A0, que passa no `@NotBlank` (Fase 7, `/gate`; FV-10): de 1 a 9, "O motivo deve ter de 10 a 500 caracteres.", porque o mínimo é conferido antes do vazio; com 10 ou mais, "Informe o motivo."; só com espaços comuns, o `@NotBlank` barra antes, com "Informe o motivo." | RF-09 / CA-11, RS-16, RS-23, RS-49 |
| 400 | requisição sem corpo ou com corpo malformado: formato padrão, sem `campos` | RS-23, RS-49 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-09 / CA-9, RS-10, RS-08 |
| 404 | identificador de categoria que não existe, com o corpo válido no DTO | RF-09 / CA-9, CA-17 |
| 405 | `DELETE /api/categorias/{id}`, a rota antiga: "Método não permitido para este recurso.", em `application/problem+json`; nada é removido e o histórico não ganha registro | RS-49, RS-23 |
| 409 | "Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. Se o nome não serve mais, edite a categoria."; a categoria continua existindo. A mesma resposta quando a recusa vem do banco, pela chave estrangeira, no `flush` (oportunidade publicada no mesmo instante), sem registro no histórico | RF-09 / CA-7, CA-20; RS-23 |
| 500 | a gravação do registro do histórico falhou: a transação inteira é desfeita e a categoria não é removida; corpo no formato padrão, sem detalhe interno | RF-09 / CA-12, RS-23, RS-49 |

Em toda recusa (400, 401, 403, 404, 405, 409), a categoria continua existindo e o histórico não
ganha registro (RF-09 / CA-11, RS-49). O motivo viaja só no corpo, nunca no endereço, e não vai
para o log (RS-49).

Na tela (`AdminCategoriasPage`, fatia 3; itens 1 e 4 a 7 de
[`cenarios/fatia-3.md`](../../cenarios/fatia-3.md)). É apresentação: fica aqui só o que tem texto
ou chamada à API.

| Regra | Como | Critério |
|---|---|---|
| Janela | um `Modal` só, que é a própria confirmação (não há segunda janela), com o título `Remover a categoria "Educação financeira"?` (o nome entre aspas duplas, como texto); o texto "A categoria deixará de aparecer na lista e no filtro da busca. Esta ação não pode ser desfeita."; o campo obrigatório "Motivo", com a dica "De 10 a 500 caracteres. Fica no histórico das categorias."; o botão principal "Remover categoria", com o estilo destrutivo (`Button` com `variant="danger"`; nunca "Confirmar" nem "OK"); e "Cancelar", a opção segura | RF-09 / CA-6, CA-13, RS-20 |
| Foco ao abrir | no campo "Motivo", nunca no botão destrutivo: a `JanelaDeCategoria` põe o foco no campo depois que o `Modal` monta, sem prop nova no `Modal` | RF-09 / CA-6, CA-13 |
| Desistência | "Cancelar" e `Esc` fecham a janela, com ou sem motivo digitado, sem nenhuma requisição de remoção; a categoria continua na lista | RF-09 / CA-8 |
| Validação espelhada | motivo obrigatório, de 10 a 500 caracteres; com erro, a mensagem aparece junto ao campo e a API não é chamada | RS-17 |
| 400 | a mensagem da API aparece junto ao campo "Motivo", com o foco nele | RF-09 / CA-11 |
| Sucesso | a página pede a lista de novo e mostra `Categoria "Educação financeira" removida.` num `Toast` no lugar da linha, com o foco no "Editar" do item seguinte, ou do anterior, ou em "Nova categoria" se a lista ficou vazia | RF-09 / CA-6 |
| 409 e 404 | a janela mostra o texto num `Alert`, com o foco, e só o botão "Fechar"; depois do 404, ao fechar, a página pede a lista de novo e o foco vai para o título da página | RF-09 / CA-7, CA-17 |
| Falha de rede, 5xx ou 20 s sem resposta | a página pede a lista de novo e a janela mostra que não foi possível confirmar a remoção, pedindo para conferir na lista antes de tentar de novo | RNF-10 / CA-16 |

O nome da categoria, no título da janela e nos avisos, é exibido como texto, nunca como HTML
(RS-20).
