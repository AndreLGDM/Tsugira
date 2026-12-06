# UC-15 — Criar oportunidade

| | |
|---|---|
| Ator | Organização |
| Requisitos | RF-11 (CA-1 a CA-19), RF-10 (CA-2, CA-4), RF-06 (CA-2), RF-13 (CA-7, a data de criação); RF-03 (CA-17, CA-18) e RNF-10 (CA-5, CA-7, CA-9, CA-11, CA-13, CA-15, CA-16), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-13, RS-16, RS-17, RS-20, RS-21, RS-23, RS-34, RS-48, RS-57 |
| Endpoint | `POST /api/oportunidades`. O arquivo estático `/municipios/{UF}.json` não é endpoint da API |
| Perfil | `ORGANIZACAO`, com a organização `APROVADA` |
| Página | `OportunidadeFormPage`, com o `CampoDeCidade` |

**Cidade pela lista do IBGE (2026-12-06; decisões do usuário sobre
[`cenarios/cidade-ibge.md`](../../cenarios/cidade-ibge.md), itens 2, 4, 16 e 20 e pergunta D;
[ADR-045](../../decisoes/ADR-045-lista-de-municipios-do-ibge.md); RS-16, RS-57; RF-11 / CA-11
revisto, CA-18 e CA-19).** O que este arquivo dizia da cidade (a regra dos caracteres com a
mensagem própria, a cidade obrigatória no DTO e a troca do apóstrofo antes de gravar) é
substituído por isto:

- **DTO.** `OportunidadeRequest.cidade` deixa de ser obrigatória no DTO e fica só com o teto de
  200 do valor bruto. A obrigatoriedade passa ao service, que conhece a modalidade.
- **Service.** A cidade é a **última conferência antes da gravação**, depois do título repetido
  (na edição ela precisa vir depois da trava, e as duas operações ficam com a mesma ordem). O
  service a normaliza (`TextoNormalizado.normalizar`; ausente vale vazia). Vazia: com `ONLINE`,
  grava `cidade` e `codigoIbge` nulos, sem erro; com `PRESENCIAL` ou `HIBRIDA`, 400 com "Informe a
  cidade.". Preenchida, em qualquer modalidade: `MunicipioService.resolver(uf, cidade)`, o mesmo
  ponto do [UC-02](UC-02-cadastrar-organizacao.md), que devolve o `Municipio` ou responde 400 com
  "Escolha uma cidade da lista."; são gravados o nome e o código da lista. O apóstrofo
  tipográfico não precisa mais de troca: o que se grava é o nome da lista.
- **UF.** Continua obrigatória em todas as modalidades, pelo DTO.
- **Resposta.** O `OportunidadeResponse` não muda de campos: `cidade` pode vir nula (`ONLINE` sem
  cidade), e a resposta **não** traz `cidadeForaDaLista` nem o código, porque é o formato do item
  da busca pública (RS-56, RF-15 / CA-19). Uma oportunidade nova nunca nasce sinalizada.
  `codigoIbge` e `cidadeForaDaLista` no corpo são ignorados (RS-12).

| Resposta (cidade do IBGE) | Quando | Critério |
|---|---|---|
| 201 | "recife" com `PE`: grava "Recife" e `2611606`; "Santa Bárbara d’Oeste" com `SP`: grava "Santa Bárbara d'Oeste". Com `ONLINE`, `cidade` ausente, nula, vazia, só de espaços ou só de U+200B: grava `cidade` e `codigoIbge` nulos, e a resposta traz `cidade` nula; com `ONLINE` e "recife", grava "Recife" e o código | RF-11 / CA-11, CA-18, CA-19; RS-16, RS-57 |
| 400 `campos.cidade` | `PRESENCIAL` ou `HIBRIDA` sem cidade, ou com ela vazia depois de normalizada: "Informe a cidade." | RF-11 / CA-10, CA-19; RS-16 |
| 400 `campos.cidade` | valor bruto com mais de 200 caracteres (DTO), "Recife 2", "81 99999-0000", "PIX: Recife", mais de 80 caracteres depois de normalizada, "Olinda" com `SP`, "Ceilândia" com `DF`, em qualquer modalidade, inclusive `ONLINE`: "Escolha uma cidade da lista.", o mesmo corpo em todos os casos; nada é criado | RF-11 / CA-11, CA-18, CA-19; RS-16, RS-57 |
| 400 `campos.uf` | sem `uf`, também com `ONLINE` e sem cidade | RF-11 / CA-19, RS-16 |

| Na tela (cidade do IBGE) | Como | Critério |
|---|---|---|
| Estado e cidade | "Estado (UF)" antes de "Cidade", com o `select` de nomes (`NOMES_DAS_UFS`) e o `CampoDeCidade`, como no [UC-02](UC-02-cadastrar-organizacao.md). Com a modalidade "Online", o campo passa `opcional` ("Cidade (opcional)"), continua na tela e guarda o que foi escolhido ao trocar de modalidade; a dica da modalidade passa a "Para oportunidades online, não é preciso informar o endereço nem a cidade." | RF-11 / CA-18, CA-19; RF-03 / CA-17, CA-18 |
| Validação espelhada | `validarOportunidade` deixa de ter a regra dos caracteres da cidade e recebe, nos valores, o `naLista` que a `OportunidadeFormPage` guardou do `CampoDeCidade`: cidade vazia fora de "Online", "Informe a cidade."; texto fora da lista carregada (`naLista` falso), "Escolha uma cidade da lista."; nos dois, a API não é chamada. Sem a lista (`naLista` indefinido), a tela envia, e quem decide é o servidor | RF-11 / CA-11, CA-19; RS-17 |

CRUD 2, criar. A dona da oportunidade é sempre a organização do usuário da sessão: o
`OportunidadeRequest` não tem campo de dona, e um identificador de outra organização no corpo é
ignorado (RF-11 / CA-6, RS-12). O status da organização é lido do banco na hora (RS-13). O
formulário carrega as categorias pelo [UC-09](UC-09-listar-categorias.md), mostra o aviso do
edital (RF-10 / CA-2) e oferece só os sete públicos prioritários da lista fixa (RF-10 / CA-4).

Planejamento das lacunas (2026-12-02; fatia 4). A oportunidade ganha **local** e **início**
(`local` e `inicio` no `OportunidadeRequest`). O local é obrigatório quando a modalidade é
`PRESENCIAL` ou `HIBRIDA` e descartado quando é `ONLINE` (RF-11 / CA-7). O início é obrigatório e,
**na publicação**, não pode ser anterior ao instante do servidor, lido do relógio injetado
(RF-11 / CA-8, P-15, RS-34).

**Fatia 4 (decisões do usuário em 2026-12-03 sobre
[`cenarios/fatia-4.md`](../../cenarios/fatia-4.md); RF-11 / CA-10 a CA-17).**

- **Texto normalizado (RS-16).** O DTO confere só a presença e o **teto do valor bruto**
  (título 200, cidade 200, local 400, descrição 2000). Depois dele, o service normaliza título,
  cidade e local com `TextoNormalizado.normalizar`, tira os caracteres invisíveis da descrição
  com `TextoNormalizado.semInvisiveis` (quebras de linha, tabulações e espaços ficam) e só então
  confere tamanho, letra e os caracteres da cidade. Na cidade aceita, o apóstrofo tipográfico
  (U+2019) é trocado pelo comum (U+0027) antes de gravar (CO-3). É o valor normalizado que é
  gravado e devolvido.
- **Teto de um ano.** O prazo vai até um ano depois de hoje, e o início, até o fim desse dia,
  pelo relógio do servidor (RF-11 / CA-12).
- **Título repetido.** A organização não pode ter outra oportunidade **não removida**, aberta ou
  encerrada, com a mesma chave de título (`TextoNormalizado.chaveDeComparacao`): 409, citando o
  título gravado. A corrida entre dois pedidos é decidida pelo índice único
  `uk_oportunidade_organizacao_chave_ativa` ([`er.md`](../er.md)): a gravação é feita com
  `saveAndFlush`, e a recusa vira 409 com a mensagem genérica, nunca 500 (RF-11 / CA-13, RS-23).
- **Categoria removida no meio do envio.** A recusa da chave estrangeira
  `fk_oportunidade_categoria`, na mesma gravação, vira 400 em `campos.categoriaId` (RF-11 /
  CA-14, RS-23). O service distingue as duas recusas **pelo nome da restrição**; qualquer outra
  falha de integridade continua sendo 500.
- **Data de criação.** A oportunidade nasce com `criadaEm` do relógio do servidor e sem
  `editadaEm`; os dois campos não existem no `OportunidadeRequest`, e enviados no corpo são
  ignorados (RS-12, RS-48).

Link completado na tela (decisão do usuário em 2026-12-03, na fatia 2;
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
    participant CC as CampoDeCidade
    participant A as apiClient
    participant EST as Arquivos estáticos
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant SM as MunicipioService
    participant RO as OrganizacaoRepository
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant RM as MunicipioRepository
    participant DB as MySQL
    opt escolhe o estado (RF-11 / CA-18, RS-57)
        U->>P: escolhe o estado em "Estado (UF)"
        P->>CC: uf escolhida
        CC->>A: get("/municipios/{UF}.json")
        A->>EST: GET /municipios/{UF}.json
        EST-->>A: 200 com a lista de codigo e nome, ou a falha de carregamento, como no UC-02
        A-->>CC: lista de municípios
    end
    U->>P: preenche o formulário e envia
    P->>P: completarLink(link), validarLink(link completado) e validarOportunidade(valores, hoje, modo)
    alt campo recusado na tela (RS-17, RS-21)
        P-->>U: a mensagem junto ao campo, sem chamar a API
    else aceito na tela
    P->>A: post("/api/oportunidades", dados), com o link completado
    A->>SEG: POST /api/oportunidades
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else sem o token CSRF (RS-08)
        SEG-->>A: 403
    else perfil diferente de ORGANIZACAO (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: criar(request, usuarioId)
        alt campo ausente, acima do teto do valor bruto, valor fora de uma lista ou link recusado pelo LinkValidoValidator (RS-16, RS-21)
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
            else título, descrição ou local fora das regras depois de normalizados (RS-16)
                Note over S: TextoNormalizado.normalizar em título e local,<br/>TextoNormalizado.semInvisiveis na descrição.<br/>A cidade saiu desta conferência e é normalizada na última, antes da gravação (ramos da cidade, adiante)
                S-->>C: CampoInvalidoException(campo, mensagem)
                C-->>A: 400 com campos
            else prazo anterior a hoje ou posterior a hoje mais um ano (RF-11 / CA-3, CA-12)
                S-->>C: CampoInvalidoException("prazo", mensagem)
                C-->>A: 400 com campos
            else início anterior ao instante do servidor ou posterior ao fim do dia de hoje mais um ano (RF-11 / CA-8, CA-12)
                S-->>C: CampoInvalidoException("inicio", mensagem)
                C-->>A: 400 com campos
            else categoria inexistente (RF-11 / CA-4, CA-14)
                S->>RC: findById(categoriaId)
                RC->>DB: SELECT categoria WHERE id = ?
                S-->>C: CampoInvalidoException("categoriaId", "A categoria escolhida foi removida. Escolha outra.")
                C-->>A: 400 com campos
            else a organização já tem oportunidade não removida com a mesma chave de título (RF-11 / CA-13)
                Note over S: chave = TextoNormalizado.chaveDeComparacao(título normalizado)
                S->>ROP: findByOrganizacaoIdAndChaveTituloAndRemovidaFalse(organizacaoId, chave)
                ROP->>DB: SELECT oportunidade WHERE organizacao_id = ? AND chave_titulo = ? AND removida = false
                S-->>C: ConflitoException, com o título gravado
                C-->>A: 409
                A-->>P: erro 409
                P-->>U: a mensagem junto ao campo "Título"
            else cidade vazia depois de normalizada, com modalidade PRESENCIAL ou HIBRIDA (RS-16, RF-11 / CA-19)
                S-->>C: CampoInvalidoException("cidade", "Informe a cidade.")
                C-->>A: 400 com campos
            else cidade preenchida e fora da regra do campo, em qualquer modalidade (RS-16, RF-11 / CA-11)
                S->>SM: resolver(uf, cidade)
                SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista."), sem consultar a lista
                S-->>C: CampoInvalidoException("cidade", "Escolha uma cidade da lista.")
                C-->>A: 400 com campos
            else cidade preenchida e nenhum município da UF enviada tem a chave dela (RS-57, RF-11 / CA-18)
                S->>SM: resolver(uf, cidade)
                SM->>RM: findByUf(uf)
                RM->>DB: SELECT municipio WHERE uf = ?
                SM-->>S: CampoInvalidoException("cidade", "Escolha uma cidade da lista.")
                S-->>C: CampoInvalidoException("cidade", "Escolha uma cidade da lista.")
                C-->>A: 400 com campos
                A-->>P: erro 400
                P-->>U: "Escolha uma cidade da lista.", junto do campo "Cidade"
            else sem repetição, com a cidade da lista ou, se ONLINE, sem cidade
                opt cidade preenchida
                    S->>SM: resolver(uf, cidade)
                    SM->>RM: findByUf(uf)
                    RM->>DB: SELECT municipio WHERE uf = ?
                    SM-->>S: Municipio, com o código e o nome oficial
                end
                Note over S: cidade e codigoIbge do Municipio, ou os dois nulos se ONLINE sem cidade
                Note over S: criadaEm = LocalDateTime.now(clock), editadaEm nulo, chaveTitulo = chave
                S->>ROP: saveAndFlush(oportunidade)
                ROP->>DB: INSERT oportunidade da organização da sessão, com o local nulo se a modalidade é ONLINE
                alt o banco recusa por uk_oportunidade_organizacao_chave_ativa (corrida, RS-23)
                    S-->>C: ConflitoException, com a mensagem genérica
                    C-->>A: 409
                else o banco recusa por fk_oportunidade_categoria (categoria removida no mesmo instante, RS-23)
                    S-->>C: CampoInvalidoException("categoriaId", "A categoria escolhida foi removida. Escolha outra.")
                    C-->>A: 400 com campos
                    A-->>P: erro 400
                    P->>A: get("/api/categorias")
                    P-->>U: a lista de categorias recarregada e a mensagem junto ao campo "Categoria"
                else gravada
                    Note over S: a resposta traz demonstracao, calculado pelo responsável da organização dona (RS-56, como no UC-10). O demonstracao enviado no corpo é ignorado (RS-12)
                    S-->>C: OportunidadeResponse
                    C-->>A: 201 OportunidadeResponse, com Location
                    A-->>P: oportunidade criada
                    P-->>U: vai para Minhas oportunidades, página 1, com o aviso junto do cartão novo
                end
            end
        end
    end
    end
```

O `else` da conferência na tela abre antes do envio e fecha no `end` final: tudo o que está entre
os dois só acontece com os campos aceitos na tela. Os ramos da API continuam valendo para quem a
chama sem a tela. A recarga das categorias depois do 400 em `campos.categoriaId` é a chamada do
[UC-09](UC-09-listar-categorias.md), e vale também quando o 400 vem da conferência por
`findById`.

| Resposta | Quando | Critério |
|---|---|---|
| 201 | oportunidade criada para a organização da sessão, mesmo com outra dona, `removida`, `id`, `criadaEm` ou `editadaEm` no corpo; título, cidade e local gravados normalizados, e a descrição, sem caracteres invisíveis. A resposta traz `demonstracao`, calculado como no [UC-10](UC-10-buscar-oportunidades.md); o `demonstracao` do corpo é ignorado | RF-11 / CA-1, CA-5, CA-6, CA-10; RS-12, RS-16, RS-48, RS-56 |
| 400 `campos` | campo obrigatório ausente; valor bruto acima do teto (título 200, cidade 200, local 400, descrição 2000); vagas, público, modalidade ou UF fora das regras | RF-11 / CA-4, RS-16 |
| 400 `campos.titulo` | vazio depois de normalizado: "Informe o título."; fora de 5 a 120 caracteres depois de normalizado; sem letra: "Escreva o título com pelo menos uma letra." | RF-11 / CA-4, CA-10; RS-16 |
| 400 `campos.descricao` | menos de 20 caracteres depois de tirados os invisíveis | RF-11 / CA-10, RS-16 |
| 400 `campos.cidade` | **revisto na cidade pela lista do IBGE:** ver a tabela "Resposta (cidade do IBGE)", no começo deste arquivo. (Antes: vazia, "Informe a cidade."; fora de 2 a 80; com número ou símbolo, "O nome da cidade só pode ter letras, espaço, hífen e apóstrofo. Apague números e outros símbolos.") | RF-11 / CA-10, CA-11, CA-18, CA-19; RS-16, RS-57 |
| 400 `campos.local` | modalidade `PRESENCIAL` ou `HIBRIDA` sem local, ou com local vazio depois de normalizado: "Informe o endereço onde a oportunidade acontece."; local fora de 5 a 200 caracteres depois de normalizado | RF-11 / CA-7, CA-10; RS-16 |
| 400 `campos.link` | o link começa com `http://`: "Endereços com http:// não são aceitos. Use um que comece com https://."; qualquer outro que não é endereço completo com `https://`: "Digite um endereço válido, como https://exemplo.org."; nada é criado | RF-11 / CA-5, RS-21 |
| 400 `campos.prazo` | anterior a hoje: "O prazo deve ser hoje ou uma data futura."; posterior a hoje mais um ano: "O prazo pode ser de até um ano a partir de hoje. Escolha uma data até dd/mm/aaaa." | RF-11 / CA-3, CA-12 |
| 400 `campos.inicio` | sem início: "Informe a data e o horário de início."; anterior ao instante do servidor: "Essa data já passou. Escolha uma data e um horário a partir de agora."; posterior ao fim do dia de hoje mais um ano: "O início pode ser em até um ano a partir de hoje. Escolha uma data até dd/mm/aaaa." | RF-11 / CA-8, CA-12; RS-34 |
| 400 `campos.categoriaId` | a categoria não existe, ou foi removida durante a gravação: "A categoria escolhida foi removida. Escolha outra." | RF-11 / CA-4, CA-14; RS-23 |
| 401 | sem sessão ou sessão inválida | RF-06 / CA-1, RS-09 |
| 403 | sem o token CSRF | RS-08 |
| 403 | perfil `CIDADAO` ou `ADMIN` | RF-06 / CA-2, RS-10 |
| 403 | organização `PENDENTE` ou `REJEITADA`: "Sua organização ainda não foi aprovada para publicar." | RF-11 / CA-2, RS-13 |
| 409 | a organização já tem oportunidade não removida com a mesma chave de título: `Sua organização já tem a oportunidade "<título gravado>". Mude o título ou edite a que já existe.` | RF-11 / CA-13, RS-16 |
| 409 | a mesma repetição, descoberta só na gravação (dois pedidos ao mesmo tempo): "Sua organização já tem uma oportunidade com este título. Mude o título ou edite a que já existe." | RF-11 / CA-13, RS-23 |

**Ordem das conferências no service:** o status da organização; os textos normalizados (título,
descrição, local); o prazo; o início; a categoria; o título repetido; a cidade (vazia conforme a
modalidade, depois `MunicipioService.resolver`; até a cidade pela lista do IBGE, ela era conferida
junto dos outros textos); a gravação. A
consulta do título repetido é sempre pela organização da sessão: a oportunidade de outra
organização nunca conta nem é citada (RS-11), e a removida não conta. "Curso gratuito de
informática básica — turma 2" convive com "Curso gratuito de informática básica", porque o número
faz parte da chave.

O 201 com modalidade `ONLINE` e sem local é válido; se o corpo trouxer `local` com `ONLINE`, o
valor é descartado e gravado nulo, e a resposta traz `local` nulo (RF-11 / CA-7). Os limites do
teto são aceitos: com o relógio em 2026-12-01 10:00, o prazo 2027-12-01 e o início 2027-12-01
23:59 passam, e 2027-12-02 é recusado nos dois. O início igual ou posterior ao instante do
servidor (2026-12-01 11:00, no exemplo) é aceito. As datas das mensagens saem em dd/mm/aaaa.

## Na tela

`OportunidadeFormPage` (fatia 4). Textos, dicas, foco e posição dos avisos são apresentação; ficam
aqui para os testes de página.

| Regra | Como | Critério |
|---|---|---|
| Validação espelhada | `validarOportunidade(valores, hoje, modo)`, de `regrasDaOportunidade.js`, na pasta da página: as mesmas regras e mensagens do servidor para título, descrição, cidade, local, prazo, início e vagas, contando o tamanho depois de `normalizarTexto` (de `src/normalizarTexto.js`); ao sair do campo e no envio. A tela envia o texto **como foi digitado**: quem normaliza é o servidor | RS-17, RNF-10 / CA-13 |
| Local | o campo "Local" aparece com "Presencial" e "Híbrida" e some com "Online"; o valor digitado fica guardado enquanto o formulário está aberto e só é descartado no envio com "Online"; `autocomplete="off"`; junto da modalidade, a dica "Para oportunidades online, não é preciso informar o endereço." | RF-11 / CA-7, RNF-10 / CA-9 |
| Prazo e início | dois grupos `CampoDeDataEHora`, no padrão da data de nascimento, sem calendário nativo: "Prazo para se inscrever" (o mesmo texto do cartão; era "Prazo" até o `/gate` da fatia 4) com Dia, Mês e Ano; "Início" com Dia, Mês, Ano, Hora e Minuto. A tela recusa, sem chamar a API, a data vazia, incompleta, que já passou ou além do teto, com as mesmas mensagens do backend | RF-11 / CA-3, CA-8, CA-12; RNF-10 / CA-11 |
| Dica de dados de pessoas | em "Descrição" e em "Local": "Este texto aparece para todas as pessoas. Não escreva telefone nem endereço de uma pessoa." | RF-11 / CA-15, RS-30 |
| Link completado | como na linha "Link completado" do [UC-02](UC-02-cadastrar-organizacao.md), com `completarLink` e `validarLink`; vale igual na edição ([UC-17](UC-17-editar-oportunidade.md)) | RF-11 / CA-5, RS-21 |
| 409 do título | a mensagem da API junto ao campo "Título", com o título exibido como texto (RS-20) | RF-11 / CA-13 |
| 400 da categoria | a tela chama `categoriaService.listar()` de novo e mostra a mensagem junto ao campo "Categoria" | RF-11 / CA-14 |
| Envio sem confirmação | com falha de rede, 5xx ou 20 s sem resposta (`semConfirmacao(erro)`), o botão volta a ficar disponível, os campos continuam preenchidos e, junto do botão, aparece o `Alert` fixo "Não sabemos se a oportunidade foi publicada. Confira em Minhas oportunidades antes de enviar de novo.", com "Minhas oportunidades" como link e com o foco | RF-11 / CA-16, RNF-10 / CA-16 |
| Depois do 201 | `navigate("/minhas-oportunidades", { state: { mensagem, oportunidadeId } })`, com a mensagem `Oportunidade "<título>" publicada.`; a lista mostra o `Toast` junto do cartão novo, que recebe o foco ([UC-16](UC-16-listar-minhas-oportunidades.md)) | RF-11 / CA-17, RNF-10 / CA-15 |
| Organização não aprovada | no lugar do formulário, sem nenhum campo: se `PENDENTE`, "Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado em Minha organização: não enviamos aviso por e-mail."; se `REJEITADA`, "Sua organização não foi aprovada. Veja o motivo em Minha organização, corrija os dados e salve para pedir uma nova análise."; nos dois, "Minha organização" é link, e a tela não tem "Cancelar": abaixo do aviso fica o link "Voltar para Minhas oportunidades" (`/gate` da fatia 4). O status vem do [UC-13](UC-13-consultar-perfil-da-organizacao.md) | RF-11 / CA-9 |
| Cancelar | "Cancelar" e os links do menu abrem "Sair sem salvar? O que você preencheu será perdido." quando há campo alterado | RNF-10 / CA-7 |
| Sessão vencida com o formulário preenchido | o 401 do envio não abre "Sair sem salvar?"; depois de entrar de novo com a mesma conta, o formulário volta preenchido, nada enviado, com "Mantivemos o que você tinha preenchido. Confira e envie de novo." ([trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)); vale igual na edição ([UC-17](UC-17-editar-oportunidade.md)) | RF-06 / CA-8 |
