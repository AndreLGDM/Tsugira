# UC-18 — Remover oportunidade

| | |
|---|---|
| Ator | Organização (dona) e Admin |
| Requisitos | RF-14 (CA-1 a CA-5), RF-18 (CA-1, CA-2), RF-10, RF-06 (CA-4); RF-31 (CA-7, CA-10: as denúncias pendentes, desejável) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-13, RS-14; RS-45 (desejável) |
| Endpoint | `DELETE /api/oportunidades/{id}` |
| Perfil | `ORGANIZACAO` dona do registro, em qualquer status; `ADMIN` |
| Página | `MinhasOportunidadesPage` (organização) e `OportunidadeDetalhePage` (`ADMIN`) |

CRUD 2, remover. O mesmo endpoint atende a organização que retira a própria oportunidade (RF-14)
e o `ADMIN` que remove a que foge às regras do edital (RF-18): o efeito é o mesmo. A remoção é
**lógica**: `removida` passa a verdadeiro e as inscrições ficam, para cada pessoa inscrita ver
"Oportunidade indisponível"
([ADR-014](../../decisoes/ADR-014-remocao-logica-e-exclusao-de-conta.md)). É sempre permitida à
dona, mesmo com inscrições e mesmo sem estar aprovada (P-8, RS-13). O service lê o perfil do
usuário da sessão no banco: se não é `ADMIN`, confere o dono (RS-11, caso a). A tela confirma
antes em uma janela; "Cancelar" não chama a API (RF-14 / CA-4).

```mermaid
sequenceDiagram
    actor U as Organização ou Admin
    participant P as MinhasOportunidadesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant RU as UsuarioRepository
    participant RD as DenunciaRepository
    participant DB as MySQL
    U->>P: escolhe remover uma oportunidade
    P-->>U: janela "Remover a oportunidade 'título'?"
    alt escolhe Cancelar
        P-->>U: fecha a janela, sem chamar a API
    else confirma
        P->>A: delete("/api/oportunidades/{id}")
        A->>SEG: DELETE /api/oportunidades/{id}
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil CIDADAO (RS-10)
            SEG-->>A: 403
        else autorizado
            SEG->>C: remover(id, usuarioId)
            C->>S: remover(id, usuarioId)
            opt RF-31 construído (desejável, depois da fatia 6)
                Note over S: agora = LocalDateTime.now(clock), lido uma única vez
                S->>S: remover(id, usuarioId, agora), que faz todo o restante com esse instante
            end
            S->>ROP: findByIdAndRemovidaFalse(id)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
            alt não existe ou já foi removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else quem pede não é ADMIN nem a organização dona (RS-11)
                S->>RU: findById(usuarioId)
                RU->>DB: SELECT usuario WHERE id = ?
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else sucesso
                S->>RU: findById(usuarioId)
                RU->>DB: SELECT usuario WHERE id = ?
                S->>ROP: save(oportunidade)
                ROP->>DB: UPDATE oportunidade SET removida = true
                opt RF-31 construído (desejável, depois da fatia 6) e quem remove é o ADMIN (RF-31 / CA-10)
                    S->>RD: decidirPendentesDaOportunidade(id, SituacaoDenuncia.RETIRADA, usuario, agora)
                    RD->>DB: UPDATE denuncia SET situacao = RETIRADA, decisor_id = ?, decidido_em = ? WHERE oportunidade_id = ? AND situacao = PENDENTE
                end
                Note over S,RD: quem remove é a organização dona: nenhuma escrita em denúncia (RS-45, RF-31 / CA-7)
                S-->>C: concluído
                C-->>A: 204
                A-->>P: removida
                P-->>U: a oportunidade some da lista
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 204 | a dona remove a própria oportunidade, com ou sem inscrições | RF-14 / CA-1, CA-2 |
| 204 | o `ADMIN` remove qualquer oportunidade | RF-18 / CA-1 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` | RF-18 / CA-2, RS-10 |
| 403 | organização que não é a dona; a oportunidade continua disponível | RF-14 / CA-3, RF-18 / CA-2, RF-06 / CA-4, RS-11 |
| 404 | oportunidade já removida ou identificador que não existe | RF-14 / CA-5 |

Depois da remoção, a oportunidade some de "Minhas oportunidades" (UC-16) e da busca pública
(UC-10), o detalhe responde 404 (UC-11) e as inscrições passam a vir com
`oportunidadeDisponivel` falso (UC-22).

**Se o RF-31 for construído** (desejável, depois da fatia 6), a remoção **pelo `ADMIN`** também
fecha as denúncias pendentes da oportunidade, na mesma transação: é uma decisão dele (RF-31 /
CA-10, [RS-45](../../03-seguranca.md#rs-45)). `remover(id, usuarioId)` lê o relógio injetado uma
única vez e passa o instante a `remover(id, usuarioId, instante)`, que faz a remoção e, se quem
remove é o `ADMIN` direto pelo detalhe (RF-18), passa todas as pendentes a `RETIRADA`, com ele
como `decisor` e esse instante como `decididoEm`, sem ler o relógio de novo. A oportunidade não
guarda data de remoção: só `removida` muda. **Removida pela organização dona, nenhuma denúncia
muda** (RS-45, RF-31 / CA-7): as pendentes continuam `PENDENTE`, sem decisor nem data, e a lista
do `ADMIN` as mostra com a observação ([UC-40](UC-40-listar-denuncias.md)); só o `ADMIN` as decide,
e só arquivando ([UC-41](UC-41-decidir-denuncia.md), RF-31 / CA-14). No caminho da organização o
instante não é usado. É também este o caminho da retirada pela denúncia (UC-41): o
`DenunciaService` chama `remover(id, usuarioId, instante)` com o instante que ele leu e com que
gravou a denúncia decidida. Antes do RF-31, só existe `remover(id, usuarioId)`, sem relógio, e os
dois blocos `opt` do diagrama não existem no código. Na `OportunidadeDetalhePage`, a ação "Remover
oportunidade" só aparece para o `ADMIN` (RF-18 / CA-2); a organização dona remove pela
`MinhasOportunidadesPage`.
