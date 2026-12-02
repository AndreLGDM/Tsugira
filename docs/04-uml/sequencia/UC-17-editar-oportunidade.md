# UC-17 — Editar oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-13 (CA-1 a CA-6), RF-11 (CA-7, CA-8, nas regras de local e início), RF-10 (CA-2, CA-4), RF-06 (CA-4); RNF-10 (CA-7), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-16, RS-21 |
| Endpoint | `PUT /api/oportunidades/{id}` |
| Perfil | `ORGANIZACAO`, dona do registro e com a organização `APROVADA` |
| Página | `OportunidadeFormPage` |

CRUD 2, atualizar. Valem as validações do [UC-15](UC-15-criar-oportunidade.md), mais três: a
oportunidade precisa existir e não estar removida; precisa ser da organização do usuário da
sessão, conferida no service com `Oportunidade.pertenceA` (RS-11, caso a); e as vagas não podem
ficar abaixo do número de inscrições `ACEITA`. A organização que deixou de estar aprovada não
edita, nem o que publicou antes (RS-13). A dona nunca muda: o corpo não tem esse campo (RS-12).
O formulário é preenchido com o detalhe público ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)) e
com as categorias ([UC-09](UC-09-listar-categorias.md)).

Planejamento das lacunas (2026-12-02; fatia 4). A edição recebe `local` e `inicio` com as mesmas
regras do UC-15, **menos uma**: o início no passado só é recusado na publicação. Na edição, o
início continua obrigatório, mas pode ser anterior ao instante do servidor, para a organização
conseguir corrigir outro campo de uma oportunidade que já começou (RF-13, P-15).

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as OportunidadeFormPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant RC as CategoriaRepository
    participant RI as InscricaoRepository
    participant DB as MySQL
    U->>P: altera os dados e salva
    P->>A: put("/api/oportunidades/{id}", dados)
    A->>SEG: PUT /api/oportunidades/{id}
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: atualizar(id, request, usuarioId)
        alt campos fora das regras, início ausente, valor fora de uma lista ou link que não é https (RS-16, RS-21)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: atualizar(id, request, usuarioId)
            S->>ROP: findByIdAndRemovidaFalse(id)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false
            alt não existe ou foi removida
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else é de outra organização (RS-11)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else organização dona não está APROVADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
            else prazo anterior à data do servidor
                S-->>C: CampoInvalidoException("prazo")
                C-->>A: 400 com campos
            else modalidade PRESENCIAL ou HIBRIDA com local ausente ou com menos de 5 caracteres (RF-11 / CA-7)
                S-->>C: CampoInvalidoException("local")
                C-->>A: 400 com campos
            else categoria inexistente
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S-->>C: CampoInvalidoException("categoriaId")
                C-->>A: 400 com campos
            else vagas abaixo do número de inscrições ACEITA
                S->>RC: findById(categoriaId)
                S->>RI: countByOportunidadeIdAndStatus(id, StatusInscricao.ACEITA)
                RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "O número de vagas não pode ser menor que o de inscrições aceitas."
            else sucesso
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S->>RI: countByOportunidadeIdAndStatus(id, StatusInscricao.ACEITA)
                RI->>DB: SELECT COUNT inscricao WHERE oportunidade_id = ? AND status = ACEITA
                S->>ROP: save(oportunidade)
                ROP->>DB: UPDATE oportunidade
                S-->>C: OportunidadeResponse
                C-->>A: 200 OportunidadeResponse
                A-->>P: oportunidade atualizada
                P-->>U: volta a Minhas oportunidades com os novos valores
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | oportunidade própria atualizada; a busca pública mostra os novos valores | RF-13 / CA-1 |
| 400 `campos` | 0 vagas, prazo no passado ou outro campo inválido; nada muda | RF-13 / CA-3, RS-16 |
| 400 `campos.local` | modalidade `PRESENCIAL` ou `HIBRIDA` sem local, ou local fora de 5 a 200 caracteres; com `ONLINE`, o local enviado é descartado | RF-13, RF-11 / CA-7 |
| 400 `campos.inicio` | sem início: "Informe a data e o horário de início." Início no passado **é aceito** na edição | RF-13, RF-11 / CA-8, P-15 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RS-10 |
| 403 | a oportunidade é de outra organização; nada muda | RF-13 / CA-2, RF-06 / CA-4, RS-11 |
| 403 | a organização foi rejeitada depois de publicar | RF-13 / CA-6, RS-13 |
| 404 | oportunidade removida ou identificador que não existe | RF-13 / CA-5 |
| 409 | "O número de vagas não pode ser menor que o de inscrições aceitas." | RF-13 / CA-4 |

A contagem das aceitas é feita sem trava de concorrência
([ADR-019](../../decisoes/ADR-019-limite-de-vagas-sem-trava.md)); a corrida entre reduzir as vagas
e aceitar uma inscrição ao mesmo tempo é o risco aceito RR-14.
