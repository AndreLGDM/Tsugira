# UC-39 — Denunciar oportunidade

> **Desejável.** Faz parte do RF-31, construído depois da fatia 6, se houver tempo. Nada deste
> arquivo é implementado antes disso.

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-31 (CA-1 a CA-3; CA-13, a conta nova com o mesmo e-mail), RF-06; RNF-10 (CA-6, CA-7, CA-9), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-11, RS-12, RS-14, RS-16, RS-17, RS-22, RS-23, RS-30, RS-33, RS-44 |
| Endpoint | `POST /api/denuncias`; `GET /api/denuncias/minha?oportunidadeId=` (consulta "já denunciou", diagrama 2) |
| Perfil | `CIDADAO` |
| Página | `OportunidadeDetalhePage` |

A pessoa avisa a equipe sobre uma oportunidade suspeita. A denúncia guarda a oportunidade, quem
denunciou (sempre o usuário da sessão, nunca um id do corpo, RS-12), o motivo, um comentário
opcional de até 500 caracteres e a data. Cada pessoa denuncia uma oportunidade **no máximo uma
vez**. Quem denunciou não aparece para a organização nem na lista do `ADMIN`
([UC-40](UC-40-listar-denuncias.md)). A oportunidade precisa estar disponível, como no detalhe
público ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)); a encerrada pode ser denunciada, porque
continua visível. A denúncia nasce com a situação `PENDENTE` e com `decisor` e `decididoEm`
nulos, e assim entra na lista do `ADMIN`, que a decide no [UC-41](UC-41-decidir-denuncia.md).
Denunciar não muda a oportunidade nem a organização, com qualquer número de denúncias (RS-44); a
resposta 201 não tem corpo (RS-22), e o comentário nunca vai para o log (RS-33). A denúncia
anonimizada pela exclusão da conta ([UC-08](UC-08-excluir-conta.md)) tem `usuario_id` nulo e não
conta em `existsByUsuarioIdAndOportunidadeId` nem na unicidade: a conta nova criada com o mesmo
e-mail denuncia de novo e recebe 201 (RF-31 / CA-13).

## 1. Denunciar

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as OportunidadeDetalhePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as DenunciaController
    participant S as DenunciaService
    participant ROP as OportunidadeRepository
    participant RD as DenunciaRepository
    participant DB as MySQL
    U->>P: escolhe "Denunciar oportunidade"
    P-->>U: formulário com o motivo, em quatro opções e nenhuma marcada, e o comentário opcional
    U->>P: escolhe o motivo, escreve o comentário e envia
    alt sem motivo ou comentário acima de 500 caracteres (RS-17)
        P-->>U: mensagem junto ao campo, sem chamar a API
    else formulário válido na tela
        P->>A: post("/api/denuncias", dados)
        A->>SEG: POST /api/denuncias
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else perfil ORGANIZACAO ou ADMIN (RS-10)
            SEG-->>A: 403
        else perfil CIDADAO
            SEG->>C: criar(request, usuarioId)
            alt sem motivo, motivo fora da lista ou comentário acima de 500 caracteres (RS-16)
                C-->>A: 400 com campos
            else DTO válido
                C->>S: criar(request, usuarioId)
                S->>ROP: findByIdAndRemovidaFalseAndOrganizacaoStatus(oportunidadeId, StatusOrganizacao.APROVADA)
                ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false AND status da organização = APROVADA
                alt oportunidade inexistente, removida ou de organização não aprovada (RS-14)
                    S-->>C: NaoEncontradoException
                    C-->>A: 404
                else a pessoa já denunciou esta oportunidade
                    S->>RD: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
                    RD->>DB: SELECT denuncia WHERE usuario_id = ? AND oportunidade_id = ?
                    S-->>C: ConflitoException
                    C-->>A: 409
                    A-->>P: erro 409
                    P-->>U: "Você já denunciou esta oportunidade."
                else sucesso
                    S->>RD: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
                    RD->>DB: SELECT denuncia WHERE usuario_id = ? AND oportunidade_id = ?
                    S->>RD: saveAndFlush(denuncia)
                    RD->>DB: INSERT denuncia do usuário da sessão, com situacao PENDENTE
                    S-->>C: concluído
                    C-->>A: 201, sem corpo
                    A-->>P: denúncia registrada
                    P-->>U: "Denúncia enviada. A equipe do Tsugira vai analisar. Você não recebe aviso do resultado."
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201, sem corpo | denúncia gravada para o usuário da sessão, com ou sem comentário, com a situação `PENDENTE`; a oportunidade não muda. Vale também para a conta nova com o e-mail de quem excluiu a conta e tinha denunciado a mesma oportunidade | RF-31 / CA-1, CA-13, RS-12, RS-22, RS-44 |
| 400 `campos.motivo` | sem motivo, ou motivo fora da lista (`XYZ`) | RF-31 / CA-2, RS-16 |
| 400 `campos.comentario` | "O comentário pode ter no máximo 500 caracteres." | RF-31 / CA-2, RS-16 |
| 401 | sem sessão ou sessão inválida | RF-31 / CA-3, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RF-31 / CA-3, RF-06, RS-10 |
| 403 | sem o token CSRF | RS-08 |
| 404 | oportunidade inexistente, removida ou de organização não aprovada | definido por analogia com RF-19 / CA-5; RS-14 |
| 409 | "Você já denunciou esta oportunidade.", também quando a primeira já foi decidida e quando a unicidade falha no banco | RF-31 / CA-2, RS-23, RS-44 |

Na tela (`OportunidadeDetalhePage`):

| Situação | O que aparece | Critério |
|---|---|---|
| `CIDADAO` | botão "Denunciar oportunidade", que abre o formulário: o motivo como lista com exatamente "Pede pagamento", "Parece golpe", "Informação falsa" e "Outro" (textos do RNF-10 / CA-6), nenhuma marcada, e o campo opcional "Comentário" (`autocomplete="off"`, RNF-10 / CA-9), com o aviso de dados sensíveis de RF-19 / CA-7 | RF-31 / CA-1 |
| sem motivo | "Escolha o motivo da denúncia.", e a API não é chamada | RF-31 / CA-2, RS-17 |
| depois do 201 ou do 409 | o formulário some, e "Você já denunciou esta oportunidade." fica no lugar do botão | RF-31 / CA-2 |
| `CIDADAO` que já denunciou, ao abrir o detalhe | "Você já denunciou esta oportunidade." no lugar do botão, pela consulta do diagrama 2 | RF-31 / CA-2 |
| visitante | "Denunciar oportunidade" leva ao login e, depois de entrar, de volta ao detalhe (`state.destino`, [UC-03](UC-03-entrar.md)) | RF-31 / CA-3, RF-04 / CA-8, RS-43 |
| `ORGANIZACAO` ou `ADMIN` | o botão não aparece | RF-31 / CA-3 |

O 404 não tem critério escrito no RF-31 e foi definido por analogia com a
inscrição ([UC-21](UC-21-inscrever-se.md)).

## 2. Consultar se já denunciou, ao abrir o detalhe

Quando quem abre o detalhe ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)) é um `CIDADAO`, a
página pergunta se ele já denunciou a oportunidade, para mostrar "Você já denunciou esta
oportunidade." no lugar do botão (RF-31 / CA-2). O detalhe público não pode trazer o dado: ele
ignora o cookie e não sabe quem está logado
([ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)). Por isso a
consulta é uma operação **protegida**, só para `CIDADAO`, como a consulta "já inscrito" do
[UC-22](UC-22-listar-minhas-inscricoes.md). Não há lista de denúncias da pessoa: a resposta é só
`MinhaDenunciaResponse(boolean denunciou)`, e o usuário é sempre o da sessão, nunca um id da
consulta (RS-11, RS-12). A consulta usa o mesmo `existsByUsuarioIdAndOportunidadeId` do envio:
denúncia anonimizada não conta (RF-31 / CA-13). Não confere a oportunidade e não responde 404:
oportunidade inexistente dá `denunciou` falso, e a resposta não diz nada da oportunidade nem de
outra pessoa (RS-22).

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as OportunidadeDetalhePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as DenunciaController
    participant S as DenunciaService
    participant RD as DenunciaRepository
    participant DB as MySQL
    U->>P: abre o detalhe de uma oportunidade, com sessão
    P->>A: get("/api/denuncias/minha", parametros)
    A->>SEG: GET /api/denuncias/minha?oportunidadeId=
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil ORGANIZACAO ou ADMIN (RS-10)
        SEG-->>A: 403
    else perfil CIDADAO
        SEG->>C: buscarMinha(oportunidadeId, usuarioId)
        alt oportunidadeId ausente ou não numérico (RS-16)
            C-->>A: 400
        else parâmetro válido
            C->>S: buscarMinha(oportunidadeId, usuarioId)
            S->>RD: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
            RD->>DB: SELECT denuncia WHERE usuario_id = ? AND oportunidade_id = ?
            S-->>C: MinhaDenunciaResponse
            C-->>A: 200 MinhaDenunciaResponse
            A-->>P: denunciou verdadeiro ou falso
            alt denunciou verdadeiro
                P-->>U: "Você já denunciou esta oportunidade." no lugar do botão
            else denunciou falso
                P-->>U: botão "Denunciar oportunidade"
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 `{ "denunciou": true }` | o usuário da sessão já denunciou a oportunidade (denúncia pendente ou decidida) | RF-31 / CA-2 |
| 200 `{ "denunciou": false }` | não denunciou, a denúncia dele foi anonimizada por uma conta anterior com o mesmo e-mail, ou a oportunidade não existe | RF-31 / CA-2, CA-13 |
| 400 | `oportunidadeId` ausente ou que não é número | RS-16 |
| 401 | sem sessão ou sessão inválida | RF-31 / CA-3, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RF-31 / CA-3, RS-10 |

**Operação nova** (correções do portão de qualidade, 2026-12-02; aprovada com os diagramas deste PR). O
RF-31 / CA-2 pede o aviso ao abrir o detalhe de novo; sem esta consulta, o aviso só existiria
depois de uma tentativa na mesma tela. O par `GET /api/denuncias/minha` está na tabela de perfis do
[RS-10](../../03-seguranca.md#rs-10) (`CIDADAO`), e o [RS-22](../../03-seguranca.md#rs-22) limita a
resposta a `denunciou`, sobre a conta da sessão.
