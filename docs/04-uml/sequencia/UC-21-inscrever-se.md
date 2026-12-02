# UC-21 — Inscrever-se em oportunidade

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-19 (CA-1 a CA-10), RF-22 (CA-2), RF-06 (CA-1) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-14, RS-16, RS-23, RS-30, RS-31, RS-33 |
| Endpoint | `POST /api/inscricoes` |
| Perfil | `CIDADAO` |
| Página | `OportunidadeDetalhePage` (formulário de inscrição) |

CRUD 3, criar. O `InscricaoRequest` tem só `oportunidadeId` e `mensagem`: o dono é sempre o
usuário da sessão e o status inicial é sempre `PENDENTE`, mesmo que o corpo traga outro dono ou
outro status (RS-12). A oportunidade precisa estar disponível: a removida e a de organização não
aprovada respondem 404, igual à que não existe (RS-14). Cada pessoa tem no máximo uma inscrição
por oportunidade: o service confere antes, e a restrição de unicidade do banco garante o mesmo
sob concorrência, respondendo 409 e não 500 (RS-23). O número de vagas não limita a inscrição,
só as aceitas (P-5).

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as OportunidadeDetalhePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant ROP as OportunidadeRepository
    participant RI as InscricaoRepository
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: escolhe Inscrever-se
    P-->>U: formulário com o campo de mensagem, o aviso de dados sensíveis e o aviso contra golpe
    P-->>U: antes do botão de enviar, "A organização verá seu nome, seu e-mail e esta mensagem."
    U->>P: escreve a mensagem, que é opcional, e envia a inscrição
    P->>A: post("/api/inscricoes", dados)
    A->>SEG: POST /api/inscricoes
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
        A-->>P: erro 401
        P-->>U: tela de login
    else perfil ORGANIZACAO ou ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: criar(request, usuarioId)
        alt mensagem com mais de 500 caracteres ou oportunidadeId ausente (RS-16)
            C-->>A: 400 com campos
        else DTO válido
            C->>S: criar(request, usuarioId)
            S->>ROP: findByIdAndRemovidaFalseAndOrganizacaoStatus(oportunidadeId, StatusOrganizacao.APROVADA)
            ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false AND status da organização = APROVADA
            alt não existe, foi removida ou a organização não está aprovada (RS-14)
                S-->>C: NaoEncontradoException
                C-->>A: 404
            else prazo já passou
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "As inscrições desta oportunidade estão encerradas."
            else a pessoa já está inscrita
                S->>RI: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
                RI->>DB: SELECT inscricao WHERE usuario_id = ? AND oportunidade_id = ?
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: "Você já está inscrito nesta oportunidade."
            else sucesso
                S->>RI: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
                RI->>DB: SELECT inscricao WHERE usuario_id = ? AND oportunidade_id = ?
                S->>RU: getReferenceById(usuarioId)
                S->>RI: saveAndFlush(inscricao)
                RI->>DB: INSERT inscricao com status PENDENTE
                S-->>C: InscricaoResponse
                C-->>A: 201 InscricaoResponse
                A-->>P: inscrição criada
                P-->>U: "Inscrição enviada."
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | inscrição `PENDENTE` do usuário da sessão, com ou sem mensagem | RF-19 / CA-1, CA-3, RF-22 / CA-2, RS-12 |
| 400 `campos.mensagem` | "A mensagem pode ter no máximo 500 caracteres." | RF-19 / CA-3, RS-16 |
| 401 | visitante sem login; a tela leva ao login | RF-19 / CA-6, RF-06 / CA-1, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RF-19 / CA-6, RS-10 |
| 404 | oportunidade removida, de organização não aprovada ou inexistente | RF-19 / CA-5, RS-14 |
| 409 | "As inscrições desta oportunidade estão encerradas." | RF-19 / CA-4 |
| 409 | "Você já está inscrito nesta oportunidade.", também quando a unicidade falha no banco | RF-19 / CA-2, RS-23 |

O formulário mostra três avisos, todos como texto na tela, antes de a pessoa enviar:

| Aviso | Onde | Critério |
|---|---|---|
| "Não inclua dados sensíveis, como números de documentos, renda ou endereço completo." | junto ao campo de mensagem | RF-19 / CA-7 |
| "A inscrição e a oportunidade são gratuitas. Não pague nada a ninguém para participar." | no formulário | RF-19 / CA-8 |
| "A organização verá seu nome, seu e-mail e esta mensagem." | antes do botão de enviar | RF-19 / CA-9, RS-31 |

O terceiro repete, na hora em que acontece, o que o aviso de privacidade do cadastro já dizia
(RS-31). A mensagem nunca vai para o log (RS-33).

Planejamento das lacunas (2026-12-02; fatia 5). Depois do 201, junto de "Inscrição enviada.", a
tela mostra "Próximo passo: a organização vai analisar sua inscrição. Acompanhe a resposta em
Minhas inscrições.", com o link "Minhas inscrições" (RF-19 / CA-10). A chamada e as respostas não
mudam. O visitante que escolhe "Inscrever-se" vai ao login e volta ao detalhe depois de entrar
(RF-04 / CA-8, [UC-03](UC-03-entrar.md)).
