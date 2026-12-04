# UC-21 — Inscrever-se em oportunidade

| | |
|---|---|
| Ator | Cidadão |
| Requisitos | RF-19 (CA-1 a CA-13), RF-22 (CA-2), RF-06 (CA-1) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-14, RS-16, RS-23, RS-30, RS-31, RS-33 |
| Endpoint | `POST /api/inscricoes` |
| Perfil | `CIDADAO` |
| Página | `OportunidadeDetalhePage`, com o componente `InscricaoNoDetalhe`, da pasta dela (formulário de inscrição) |

CRUD 3, criar. O `InscricaoRequest` tem só `oportunidadeId` e `mensagem`: o dono é sempre o
usuário da sessão e o status inicial é sempre `PENDENTE`, mesmo que o corpo traga outro dono ou
outro status (RS-12). A oportunidade precisa estar disponível: a removida e a de organização não
aprovada respondem 404, igual à que não existe (RS-14). Cada pessoa tem no máximo uma inscrição
por oportunidade: o service confere antes, e a restrição de unicidade do banco garante o mesmo
sob concorrência, respondendo 409 e não 500 (RS-23). O número de vagas não limita a inscrição,
só as aceitas (P-5).

**Fatia 5 (item 14 de [`cenarios/fatia-5.md`](../../cenarios/fatia-5.md), decisão do usuário em
2026-12-04; RF-19 / CA-13, RS-16).** A `mensagem` é gravada pela regra da descrição da
oportunidade: o service tira os caracteres invisíveis e de direção com
`TextoNormalizado.semInvisiveis` (quebras de linha, tabulações e espaços ficam) e grava **nulo**
quando ela vem ausente ou quando, pela conferência de `TextoNormalizado.normalizar`, fica vazia
(só espaços ou só invisíveis). O limite de 500 continua no DTO, sobre o valor bruto. O mesmo vale
na edição ([UC-23](UC-23-editar-mensagem-da-inscricao.md)).

**Quem chama a API (rodada 1 do `/gate` da fatia 5).** É o **`InscricaoNoDetalhe`**, componente
da pasta da `OportunidadeDetalhePage`
([contrato](../classes.md#frontend-páginas-serviços-e-chamadas)): a página o renderiza para o
`CIDADAO` ([UC-11](UC-11-ver-detalhe-da-oportunidade.md)), e é ele que mostra "Inscrever-se", o
formulário e o resultado, e que chama `inscricaoService.criar(dados)`, com `dados` igual a
`{ oportunidadeId, mensagem }`. O resultado fica no componente: nada volta à página.

O ramo "o banco recusa" é a corrida da inscrição repetida: dois envios da mesma pessoa passam
juntos pela conferência do service, e o segundo `INSERT` é recusado pelo banco, por
`uk_inscricao_usuario_oportunidade` ([`er.md`](../er.md)). O service converte essa
`DataIntegrityViolationException` em `ConflitoException`, com a mensagem da inscrição repetida:
409, e não 500 (RS-23).

```mermaid
sequenceDiagram
    actor U as Cidadão
    participant P as OportunidadeDetalhePage
    participant I as InscricaoNoDetalhe
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as InscricaoController
    participant S as InscricaoService
    participant ROP as OportunidadeRepository
    participant RI as InscricaoRepository
    participant RU as UsuarioRepository
    participant DB as MySQL
    P->>I: monta o componente para o CIDADAO, com oportunidade, usuario e focarBotao (UC-11)
    U->>I: escolhe Inscrever-se
    I-->>U: formulário com o campo de mensagem e o aviso de dados sensíveis
    I-->>U: antes do botão de enviar, "A organização verá seu nome, seu e-mail e esta mensagem."
    U->>I: escreve a mensagem, que é opcional, e envia a inscrição
    I->>A: post("/api/inscricoes", dados)
    A->>SEG: POST /api/inscricoes
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
        A-->>I: erro 401
        I-->>U: tela de login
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
                A-->>I: erro 409
                I-->>U: "As inscrições desta oportunidade estão encerradas."
            else a pessoa já está inscrita
                S->>RI: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
                RI->>DB: SELECT inscricao WHERE usuario_id = ? AND oportunidade_id = ?
                S-->>C: ConflitoException
                C-->>A: 409
                A-->>I: erro 409
                I-->>U: "Você já está inscrito nesta oportunidade."
            else pode gravar
                S->>RI: existsByUsuarioIdAndOportunidadeId(usuarioId, oportunidadeId)
                RI->>DB: SELECT inscricao WHERE usuario_id = ? AND oportunidade_id = ?
                S->>RU: getReferenceById(usuarioId)
                Note over S: mensagem = TextoNormalizado.semInvisiveis(mensagem), ou nulo se ausente ou vazia depois de normalizada (RS-16)
                S->>RI: saveAndFlush(inscricao)
                RI->>DB: INSERT inscricao com status PENDENTE
                alt o banco recusa por uk_inscricao_usuario_oportunidade (corrida da inscrição repetida, RS-23)
                    RI-->>S: DataIntegrityViolationException, e nada é gravado
                    S-->>C: ConflitoException
                    C-->>A: 409
                    A-->>I: erro 409
                    I-->>U: "Você já está inscrito nesta oportunidade."
                else gravada
                    S-->>C: InscricaoResponse
                    C-->>A: 201 InscricaoResponse
                    A-->>I: inscrição criada
                    I-->>U: no lugar do formulário, o aviso fixo "Inscrição enviada." com o próximo passo
                end
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | inscrição `PENDENTE` do usuário da sessão, com ou sem mensagem; a mensagem gravada e devolvida sem caracteres invisíveis, e nula quando só tinha espaços ou invisíveis | RF-19 / CA-1, CA-3, CA-13; RF-22 / CA-2; RS-12, RS-16 |
| 400 `campos.mensagem` | "A mensagem pode ter no máximo 500 caracteres." | RF-19 / CA-3, RS-16 |
| 401 | visitante sem login; a tela leva ao login | RF-19 / CA-6, RF-06 / CA-1, RS-09 |
| 403 | perfil `ORGANIZACAO` ou `ADMIN` | RF-19 / CA-6, RS-10 |
| 404 | oportunidade removida, de organização não aprovada ou inexistente | RF-19 / CA-5, RS-14 |
| 409 | "As inscrições desta oportunidade estão encerradas." | RF-19 / CA-4 |
| 409 | "Você já está inscrito nesta oportunidade.", também quando a unicidade falha no banco | RF-19 / CA-2, RS-23 |

O formulário mostra dois avisos, como texto na tela, antes de a pessoa enviar. O aviso contra
golpe "A inscrição e a oportunidade são gratuitas. Não pague nada a ninguém para participar."
**saiu do formulário** na fatia 5 (RF-19 / CA-8 revisto, item 10 dos cenários): com o formulário
aberto, a tela mostra uma vez só o aviso contra golpe do detalhe (RF-16 / CA-6,
[UC-11](UC-11-ver-detalhe-da-oportunidade.md)).

| Aviso | Onde | Critério |
|---|---|---|
| "Não inclua dados sensíveis, como números de documentos, renda ou endereço completo." | junto ao campo de mensagem | RF-19 / CA-7 |
| "A organização verá seu nome, seu e-mail e esta mensagem." | antes do botão de enviar | RF-19 / CA-9, RS-31 |

O segundo repete, na hora em que acontece, o que o aviso de privacidade do cadastro já dizia
(RS-31). A mensagem nunca vai para o log (RS-33).

## Na tela

`InscricaoNoDetalhe`, dentro da `OportunidadeDetalhePage`: formulário de inscrição (fatia 5;
itens 5, 9 e 14 dos cenários). Textos e foco são apresentação; ficam aqui para os testes de
página (`OportunidadeDetalhePage.test.jsx`, que exercita o componente). Nenhuma chamada nova.

| Regra | Como | Critério |
|---|---|---|
| Campo "Mensagem" | o contador "0 de 500 caracteres" do `FormField`, sem cortar o que é colado; com mais de 500, o envio mostra "A mensagem pode ter no máximo 500 caracteres." sem chamar a API (RS-17). A tela envia o texto como foi digitado: quem tira os invisíveis é o servidor | RF-19 / CA-13, CA-3 |
| Depois do 201 | o formulário dá lugar a um `Alert` fixo com "Inscrição enviada." e o próximo passo de RF-19 / CA-10, que recebe o foco; sem `Toast` e sem "Você já está inscrito nesta oportunidade." junto dele | RF-19 / CA-10, CA-11 |
| Envio sem confirmação | com `semConfirmacao(erro)` (`mensagens.js`: `status` 0 ou 5xx), o botão volta a ficar disponível, a mensagem continua no campo e aparece o aviso fixo "Não sabemos se a inscrição foi enviada. Confira em Minhas inscrições.", com o link "Minhas inscrições", que recebe o foco | RF-19 / CA-12 |
| 409 de inscrição repetida | sem envio anterior sem confirmação, "Você já está inscrito nesta oportunidade."; depois de um envio sem confirmação, o 409 do novo envio é **informação, não erro**: a tela mostra o aviso de "Depois do 201", porque o primeiro pedido tinha gravado | RF-19 / CA-2, CA-12 |

Planejamento das lacunas (2026-12-02; fatia 5). Depois do 201, junto de "Inscrição enviada.", a
tela mostra "Próximo passo: a organização vai analisar sua inscrição. Acompanhe a resposta em
Minhas inscrições.", com o link "Minhas inscrições" (RF-19 / CA-10). A chamada e as respostas não
mudam. O visitante que escolhe "Inscrever-se" vai ao login e volta ao detalhe depois de entrar
(RF-04 / CA-8, [UC-03](UC-03-entrar.md)).
