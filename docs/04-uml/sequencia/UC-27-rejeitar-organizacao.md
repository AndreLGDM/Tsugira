# UC-27 — Rejeitar organização

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-08 (CA-3 a CA-9, CA-24, CA-26 a CA-30 e, na fatia 6, CA-34 a CA-36), RF-10; RNF-09 (CA-2, regra 6) e RNF-10 (CA-4, CA-15, CA-16), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-14, RS-15, RS-16, RS-20, RS-23, RS-52 (a cópia do CNPJ no registro; a rejeição tira o selo) |
| Endpoint | `POST /api/organizacoes/{id}/rejeicao`; depois do 200, `GET /api/organizacoes` ([UC-25](UC-25-listar-organizacoes.md)) |
| Perfil | `ADMIN` |
| Página | `AdminOrganizacoesPage` |

O `ADMIN` rejeita uma organização `PENDENTE` ou `APROVADA`, sempre com um motivo de 10 a 500
caracteres. **Desde a fatia 6** (RF-08 / CA-34, decisão do usuário em 2026-12-04), rejeitar uma
`REJEITADA` responde 409 com "Esta organização já foi analisada.", sem gravar nada (antes,
respondia 200 e acrescentava um registro); a rejeição que perde a corrida para outra decisão
recebe o mesmo 409, pela troca da falha de versão descrita no
[UC-26](UC-26-aprovar-organizacao.md). O registro da rejeição guarda também a cópia do CNPJ
(RS-52). As oportunidades da `APROVADA` rejeitada não são apagadas nem marcadas: saem da busca
porque ela só mostra organização `APROVADA`, e voltam se a organização corrigir os dados e for
aprovada de novo (RF-08 / CA-35). O efeito é imediato e não exige outra gravação: como o status é
lido do banco em cada operação, as oportunidades da organização saem da busca, o detalhe delas
passa a responder 404 (RS-14) e ela deixa de criar e editar oportunidades e de ler os inscritos
(RS-13). O service grava o motivo na organização, para o responsável ver (UC-13), e acrescenta o
registro ao histórico com decisão, data e hora, id do `ADMIN` e motivo (RS-15). Desde a fatia 2
(2026-12-03), o `ADMIN` lê esse histórico em
[UC-43](UC-43-consultar-historico-de-decisoes.md); o registro da rejeição não tem conferências
nem observação.

Cenários da fatia 2 (decisão do usuário em 2026-12-03). O registro da rejeição guarda, como o da
aprovação, a **cópia** de nome, descrição, cidade, UF e link da organização no momento da
gravação, lida do banco pelo service (RF-08 / CA-24, RS-15). **A rejeição não leva versão**
(decisão do usuário; CN-3): o corpo continua só com o `motivo`, e a cópia é a dos dados gravados
quando a rejeição é escrita. Como a `Organizacao` tem `@Version`, a rejeição que perde a corrida
para outra gravação da mesma organização responde 409, e não 500 (desde a fatia 6, pelo próprio
service; [UC-26](UC-26-aprovar-organizacao.md)). Depois do 200, a página pede a lista de novo
(RF-08 / CA-28).

Planejamento das lacunas (2026-12-02; fatia 2). Rejeitar uma organização **`APROVADA`** é
destrutivo para quem já publica: antes de enviar, a tela abre uma janela de confirmação, e
"Cancelar" não faz requisição (RF-08 / CA-9, regra 6 do RNF-09). Rejeitar uma organização
`PENDENTE` não pede a confirmação. A chamada e as respostas não mudam.

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminOrganizacoesPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant RO as OrganizacaoRepository
    participant RD as DecisaoOrganizacaoRepository
    participant DB as MySQL
    U->>P: escolhe Rejeitar
    P-->>U: janela única (RF-08 / CA-9, fatia 4) "Rejeitar a organização "Coletivo Travessia"?", com a consequência, o campo "Motivo" com o foco, "Rejeitar organização" (destrutivo) e "Cancelar"
    alt escolhe "Cancelar" ou Esc
        P-->>U: fecha a janela, sem chamar a API, e a situação não muda
    else informa o motivo e escolhe "Rejeitar organização"
        P->>A: post("/api/organizacoes/{id}/rejeicao", dados)
        A->>SEG: POST /api/organizacoes/{id}/rejeicao
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
            A-->>P: erro 401
            P-->>U: vai para o login com "Sua sessão terminou por inatividade. Entre de novo para continuar.", sem guardar o motivo (RF-08 / CA-30)
        else perfil diferente de ADMIN (RS-10, RS-15)
            SEG-->>A: 403
        else autorizado
            SEG->>C: rejeitar(id, request, usuarioId)
            alt motivo ausente ou fora de 10 a 500 caracteres (RS-16)
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "Informe o motivo da rejeição."
            else DTO válido
                C->>S: rejeitar(id, request, usuarioId)
                S->>S: TextoNormalizado.normalizar(motivo)
                alt motivo normalizado vazio, só com U+00A0 e afins, que passam no @NotBlank e, com 10 ou mais, no @Size (RS-23, RS-16, FV-10)
                    S-->>C: CampoInvalidoException("motivo", "Informe o motivo da rejeição."), antes de ler a organização
                    C-->>A: 400 com campos, também para id inexistente, e nada é gravado
                    A-->>P: erro 400
                    P-->>U: "Informe o motivo da rejeição." junto ao campo
                else motivo com texto
                    S->>RO: findByIdAndUsuarioIsNotNull(id)
                    RO->>DB: SELECT organizacao WHERE id = ? AND usuario_id IS NOT NULL
                    alt não existe, ou o responsável excluiu a conta
                        S-->>C: NaoEncontradoException
                        C-->>A: 404
                    else status REJEITADA (RS-15, RF-08 / CA-34)
                        S-->>C: ConflitoException
                        C-->>A: 409 "Esta organização já foi analisada."
                        A-->>P: erro 409
                        P->>A: get("/api/organizacoes", parametros)
                        A-->>P: a lista, com o mesmo filtro e a mesma página (UC-25)
                        P-->>U: "Esta organização já foi analisada. A lista foi atualizada." junto da organização, com o foco (RF-08 / CA-36)
                    else sucesso
                        S->>RO: saveAndFlush(organizacao)
                        RO->>DB: UPDATE organizacao SET status = REJEITADA, motivo_rejeicao = ?, versao = versao + 1 WHERE id = ? AND versao = ?
                        S->>RD: save(decisaoOrganizacao)
                        RD->>DB: INSERT decisao_organizacao com REJEITADA, motivo, data e hora, id do ADMIN e a cópia de nome, descrição, cidade, UF, link e CNPJ
                        alt outra gravação mudou a organização entre a leitura e a gravação (RS-15)
                            S-->>C: ConflitoException, no lugar da OptimisticLockingFailureException, e a transação inteira é desfeita
                            C-->>A: 409 "Esta organização já foi analisada."
                        else gravado
                            S-->>C: OrganizacaoResponse
                            C-->>A: 200 OrganizacaoResponse
                            A-->>P: organização rejeitada
                            P->>A: get("/api/organizacoes", parametros)
                            A-->>P: a lista, com o mesmo filtro e a mesma página (UC-25)
                            P-->>U: um Toast mostra "Organização rejeitada." junto da organização, sem receber o foco, que vai para "Ver histórico" (RF-08 / CA-28, RNF-10 / CA-15)
                        end
                    end
                end
            end
        end
    end
```

A janela só abre quando o status mostrado na lista é `APROVADA`; o nome entre aspas é o da
organização escolhida. Ela é o `Modal` da regra 6 do RNF-09.

Ordem dentro de `OrganizacaoService.rejeitar(id, request, usuarioId)` (Fase 7, `/gate`, FV-10 do
RS-23, decisão F7-10): `TextoNormalizado.normalizar(motivo)` vazio (400, por
`CampoInvalidoException`, campo `motivo`); `findByIdAndUsuarioIsNotNull` (404); status `REJEITADA`
(409); `saveAndFlush` e registro. O `@NotBlank` não barra o motivo feito só de U+00A0, e por isso
o service o confere como vazio; como a conferência vem antes da leitura, o id inexistente com 10
ou mais U+00A0 no motivo responde 400.

Na tela (`AdminOrganizacoesPage`, fatia 2; cenários da fatia 2, decisão do usuário em 2026-12-03):

| Regra | Como | Critério |
|---|---|---|
| Campo do motivo | a dica "A organização vai ler este motivo. Diga o que ela precisa corrigir, em linguagem simples." e o contador "0 de 500 caracteres (mínimo 10)", o mesmo da observação da aprovação: ligado ao campo por `aria-describedby`, sem `aria-live`, e sem impedir digitar além de 500 | RF-08 / CA-26 |
| Sucesso | a página pede a lista de novo, com o mesmo filtro e a mesma página, e "Organização rejeitada." aparece num `Toast` renderizado no lugar ([contrato](../classes.md#componentes-reutilizáveis)): logo abaixo da linha ou do cartão da organização, com o foco no botão "Ver histórico" dela; com o filtro "Pendente", em que ela sai da lista, logo abaixo do título da lista, que recebe o foco. O foco nunca fica no `body` | RF-08 / CA-28, RNF-10 / CA-15, CA-4 |
| Erro da ação, sem janela (organização `PENDENTE`) | falha de rede, 5xx ou falta de resposta em 20 s: "Não foi possível rejeitar a organização 'Coletivo Travessia'. Verifique sua conexão e tente de novo." num `Alert` **dentro da linha ou do cartão** dessa organização, com o foco; a página não pula para o topo, o motivo digitado continua no campo e a organização continua `PENDENTE` | RF-08 / CA-29, RNF-10 / CA-4, CA-16 |
| Erro da ação, na janela (organização `APROVADA`) | a mesma mensagem num `Alert` dentro da janela, junto dos botões, com o foco; a janela continua aberta, com o motivo preservado, e nada vai para um aviso atrás dela | RF-08 / CA-29 |
| Erro do motivo | o 400 de `campos.motivo` continua junto ao campo | RF-08 / CA-3 |
| Sessão vencida no envio | com o 401, a ida ao login com "Sua sessão terminou por inatividade. Entre de novo para continuar.", **sem rascunho**: o motivo não é guardado. Depois de entrar, a tela volta à lista, recarregada da API, com o mesmo filtro e a mesma página | RF-08 / CA-30, RF-06 / CA-7 |
| Bloqueio por organização | enquanto a resposta não chega, os botões daquela organização ficam desabilitados, com `aria-busy="true"`; rejeitar outra organização nesse meio-tempo não os libera, e o histórico da primeira ganha um registro só | RNF-09 / CA-2 |
| Quem tem "Rejeitar" | a `PENDENTE` e a `APROVADA`; a `REJEITADA` não mostra o botão. Desde a fatia 6, pela API, rejeitar uma `REJEITADA` responde 409 | RF-08 / CA-27, CA-34 |
| 409 de organização já analisada (fatia 6) | a janela, se houver, fecha; a página pede a lista de novo, com o mesmo filtro e a mesma página, e mostra "Esta organização já foi analisada. A lista foi atualizada." num `Alert` junto da linha ou do cartão da organização, ou logo abaixo do título da lista quando ela saiu do filtro, com o foco | RF-08 / CA-36 |

| Resposta | Quando | Critério |
|---|---|---|
| 200 | status `REJEITADA`, motivo gravado e um novo registro no histórico, com a cópia de nome, descrição, cidade, UF, link e, desde a fatia 6, CNPJ | RF-08 / CA-4, CA-8, CA-24, RS-15, RS-52 |
| 200 | organização que estava `APROVADA`: as oportunidades dela saem da busca e o detalhe responde 404, sem serem apagadas; o selo some, porque a última decisão passa a ser a rejeição | RF-08 / CA-5, CA-35, RS-14, RS-52 |
| 400 `campos.motivo` | sem motivo: "Informe o motivo da rejeição."; o status não muda | RF-08 / CA-3, RS-16 |
| 400 `campos.motivo` | motivo só com U+00A0 (Fase 7, `/gate`; FV-10, decisão F7-10): de 1 a 9, o `@Size` do DTO responde "O motivo deve ter de 10 a 500 caracteres."; com 10 ou mais, o DTO aceita e o service, com o motivo normalizado vazio, responde "Informe o motivo da rejeição.", **antes** de `findByIdAndUsuarioIsNotNull`: com id inexistente, a resposta é 400, e não 404; nada é gravado | RS-23, RS-16 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-08 / CA-6, RS-10, RS-15, RS-08 |
| 404 | identificador de organização que não existe | RF-08 / CA-7 |
| 409 | a organização já está `REJEITADA`, ou a gravação perdeu a corrida para outra gravação da mesma organização (falha de versão): "Esta organização já foi analisada."; nada é gravado | RF-08 / CA-34, CA-36, RS-15, RS-23 |

O motivo é texto escrito pelo `ADMIN` e exibido ao responsável como texto, nunca como HTML
(RS-20). As inscrições já feitas nas oportunidades da organização continuam na lista de cada
pessoa, com "Oportunidade indisponível" (RF-20 / CA-3).
