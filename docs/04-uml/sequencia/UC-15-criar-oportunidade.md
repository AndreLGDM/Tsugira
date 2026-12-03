# UC-15 — Criar oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-11 (CA-1 a CA-9), RF-10 (CA-2, CA-4), RF-06 (CA-2); RNF-10 (CA-5, CA-7, CA-9, CA-11), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-16, RS-17, RS-21, RS-34 |
| Endpoint | `POST /api/oportunidades` |
| Perfil | `ORGANIZACAO`, com a organização `APROVADA` |
| Página | `OportunidadeFormPage` |

CRUD 2, criar. A dona da oportunidade é sempre a organização do usuário da sessão: o
`OportunidadeRequest` não tem campo de dona, e um identificador de outra organização no corpo é
ignorado (RF-11 / CA-6, RS-12). O status da organização é lido do banco na hora (RS-13). O
formulário carrega as categorias pelo [UC-09](UC-09-listar-categorias.md), mostra o aviso do
edital (RF-10 / CA-2) e oferece só os sete públicos prioritários da lista fixa (RF-10 / CA-4).

Planejamento das lacunas (2026-12-02; fatia 4). A oportunidade ganha **local** e **início**
(`local` e `inicio` no `OportunidadeRequest`). O local é obrigatório quando a modalidade é
`PRESENCIAL` ou `HIBRIDA` e descartado quando é `ONLINE` (RF-11 / CA-7). O início é obrigatório e,
**na publicação**, não pode ser anterior ao instante do servidor, lido do relógio injetado
(RF-11 / CA-8, P-15, RS-34). As duas regras que dependem de outro campo ou do relógio ficam no
service; o que é só formato fica no DTO.

Link completado na tela (decisão do usuário em 2026-12-03, na fatia 2; a página é da fatia 4;
[ADR-034](../../decisoes/ADR-034-link-completado-na-tela.md), RS-21). O campo do link segue a
regra do [UC-02](UC-02-cadastrar-organizacao.md): ao sair dele e no envio, `completarLink` e
`validarLink`, de `src/link.js` ([contrato](../classes.md#regra-do-link-no-frontend));
`exemplo.org/curso` vira `https://exemplo.org/curso` no próprio campo, e o link recusado na tela
não chega à API. O servidor não completa nada: o `LinkValidoValidator` responde 400 em
`campos.link` com a mesma mensagem que a tela daria (RF-11 / CA-5).

```mermaid
sequenceDiagram
    actor U as Organização
    participant P as OportunidadeFormPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant RO as OrganizacaoRepository
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: preenche o formulário e envia
    P->>P: completarLink(link) e validarLink(link completado), como ao sair do campo do link (UC-02)
    alt link recusado na tela, depois de completado (RF-11 / CA-5, RS-17, RS-21)
        P-->>U: "Endereços com http:// não são aceitos. Use um que comece com https://." (começa com http://) ou "Digite um endereço válido, como https://exemplo.org." (os demais), junto ao campo, sem chamar a API
    else link vazio ou aceito na tela
    P->>A: post("/api/oportunidades", dados), com o link completado
    A->>SEG: POST /api/oportunidades
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: criar(request, usuarioId)
        alt campos fora das regras, início ausente, valor fora de uma lista ou link recusado pelo LinkValidoValidator (RS-16, RS-21)
            C-->>A: 400 com campos (em campos.link, a mensagem do LinkValidoValidator)
        else DTO válido
            C->>S: criar(request, usuarioId)
            S->>RO: findByUsuarioId(usuarioId)
            RO->>DB: SELECT organizacao WHERE usuario_id = ?
            alt organização PENDENTE ou REJEITADA (RS-13)
                S-->>C: AcessoNegadoException
                C-->>A: 403
                A-->>P: erro 403
                P-->>U: "Sua organização ainda não foi aprovada para publicar."
            else prazo anterior à data do servidor
                S-->>C: CampoInvalidoException("prazo")
                C-->>A: 400 com campos
            else modalidade PRESENCIAL ou HIBRIDA com local ausente ou com menos de 5 caracteres (RF-11 / CA-7)
                S-->>C: CampoInvalidoException("local")
                C-->>A: 400 com campos
            else início anterior ao instante do servidor (RF-11 / CA-8, P-15)
                S-->>C: CampoInvalidoException("inicio")
                C-->>A: 400 com campos
            else categoria inexistente
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S-->>C: CampoInvalidoException("categoriaId")
                C-->>A: 400 com campos
            else sucesso
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S->>ROP: save(oportunidade)
                ROP->>DB: INSERT oportunidade da organização da sessão, com o local nulo se a modalidade é ONLINE
                S-->>C: OportunidadeResponse
                C-->>A: 201 OportunidadeResponse, com Location
                A-->>P: oportunidade criada
                P-->>U: a oportunidade aparece em Minhas oportunidades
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
| 201 | oportunidade criada para a organização da sessão, mesmo com outra dona no corpo; com o link `https://exemplo.org/curso`, é criada com esse link | RF-11 / CA-1, CA-5, CA-6, RS-12 |
| 400 `campos` | título, descrição, vagas, público, modalidade, cidade ou UF fora das regras | RF-11 / CA-4, RS-16 |
| 400 `campos.link` | o link começa com `http://` (`http://exemplo.org/curso`): "Endereços com http:// não são aceitos. Use um que comece com https://."; nada é criado | RF-11 / CA-5, RS-21 |
| 400 `campos.link` | qualquer outro link que não é endereço completo com `https://`: sem esquema (`exemplo.org/curso`, que o servidor não completa), `javascript:alert(1)`, `https://` sem nome de servidor, com espaço, com mais de 255 caracteres ou com `@` antes da primeira `/` depois de `https://` (`https://www.gov.br@site-falso.example`, LK-4): "Digite um endereço válido, como https://exemplo.org."; nada é criado | RF-11 / CA-5, RS-21 |
| 400 `campos.prazo` | "O prazo deve ser hoje ou uma data futura." | RF-11 / CA-3 |
| 400 `campos.local` | modalidade `PRESENCIAL` ou `HIBRIDA` sem local: "Informe o endereço onde a oportunidade acontece."; local com 4 ou com 201 caracteres | RF-11 / CA-7, RS-16 |
| 400 `campos.inicio` | sem início: "Informe a data e o horário de início."; início anterior ao instante do servidor (com o relógio em 2026-12-01 10:00, tanto 2026-11-30 09:00 quanto 2026-12-01 09:00): "Essa data já passou. Escolha uma data e um horário a partir de agora." | RF-11 / CA-8, RS-34 |
| 400 `campos.categoriaId` | a categoria não existe | RF-11 / CA-4 |
| 401 | sem sessão ou sessão inválida | RF-06 / CA-1, RS-09 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-06 / CA-2, RS-10 |
| 403 | organização `PENDENTE` ou `REJEITADA`: "Sua organização ainda não foi aprovada para publicar." | RF-11 / CA-2, RS-13 |

O 201 com modalidade `ONLINE` e sem local é válido; se o corpo trouxer `local` com `ONLINE`, o
valor é descartado e gravado nulo, e a resposta traz `local` nulo (RF-11 / CA-7). O local com 201
caracteres é recusado no DTO; o local curto ou ausente, no service, porque depende da modalidade.
O início igual ou posterior ao instante do servidor (2026-12-01 11:00, no exemplo) é aceito.

Na tela (`OportunidadeFormPage`, fatia 4):

| Regra | Como | Critério |
|---|---|---|
| Local | o campo "Local" aparece com "Presencial" e "Híbrida" e some com "Online"; `autocomplete="off"` | RF-11 / CA-7, RNF-10 / CA-9 |
| Início | data e horário de início, obrigatórios; a tela recusa, sem chamar a API, o início vazio e o que já passou, com as mesmas mensagens do backend (RS-17). O ícone do seletor nativo tem cursor de ponteiro e muda no hover (conferência manual) | RF-11 / CA-8, RNF-10 / CA-11 |
| Link completado | como na linha "Link completado" do [UC-02](UC-02-cadastrar-organizacao.md), com `completarLink` e `validarLink`: ao sair do campo ou no envio, `exemplo.org/curso` passa a `https://exemplo.org/curso` no campo, e a oportunidade é criada com esse link; `http://exemplo.org/curso` mostra "Endereços com http:// não são aceitos. Use um que comece com https://." e `javascript:alert(1)` mostra "Digite um endereço válido, como https://exemplo.org.", junto ao campo, sem chamar a API; vale igual na edição ([UC-17](UC-17-editar-oportunidade.md)) | RF-11 / CA-5, RS-21 |
| Organização não aprovada | no lugar do formulário, sem nenhum campo: se `PENDENTE`, "Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado em Minha organização: não enviamos aviso por e-mail."; se `REJEITADA`, "Sua organização não foi aprovada. Veja o motivo em Minha organização, corrija os dados e salve para pedir uma nova análise."; nos dois, "Minha organização" é link. O status vem do [UC-13](UC-13-consultar-perfil-da-organizacao.md), que tem os textos de "Minha organização" | RF-11 / CA-9 |
| Cancelar | "Cancelar" e os links do menu abrem "Sair sem salvar? O que você preencheu será perdido." quando há campo alterado | RNF-10 / CA-7 |
| Sessão vencida com o formulário preenchido | o 401 do envio não abre "Sair sem salvar?"; depois de entrar de novo com a mesma conta, o formulário volta preenchido, nada enviado, com "Mantivemos o que você tinha preenchido. Confira e envie de novo." ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)); vale igual na edição ([UC-17](UC-17-editar-oportunidade.md)) | RF-06 / CA-8 |
