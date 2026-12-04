# UC-28 — Criar categoria

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-09 (CA-1 a CA-3, CA-9, CA-10, CA-12, CA-14 a CA-16, CA-19), RF-10 (CA-3), RF-06 (CA-3) |
| Segurança | RS-06, RS-08, RS-09, RS-10, RS-12, RS-16, RS-20, RS-23, RS-49 |
| Endpoint | `POST /api/categorias`; depois do 201, `GET /api/categorias` ([UC-09](UC-09-listar-categorias.md)) |
| Perfil | `ADMIN` |
| Página | `AdminCategoriasPage` |

CRUD 1, criar. O formulário mostra o aviso "Não crie categorias de saúde, esporte ou religião: o
edital não permite." (RF-10 / CA-3); a moderação do tema é humana.

Fatia 3 (decisões do usuário em 2026-12-03, sobre [`cenarios/fatia-3.md`](../../cenarios/fatia-3.md)):

- **Nome normalizado (RS-16, RF-09 / CA-14 e CA-15).** O DTO confere só o valor bruto: `nome`
  presente e com até 200 caracteres. Depois dessa validação, o service chama
  `TextoNormalizado.normalizar(nome)` (até a fatia 3, `CategoriaService.normalizarNome`; a fatia 4
  a moveu para a classe comum, sem mudar o que faz), a única função de normalização, e é sobre o resultado
  que ele confere o que falta: não vazio, de 3 a 60 caracteres e com pelo menos uma letra. O nome
  gravado, copiado para o histórico e devolvido é o normalizado; o nome repetido é conferido pela
  chave tirada dele (item seguinte).
- **Nome repetido pela chave (RF-09 / CA-2, CA-14 e CA-19; decisão do usuário em 2026-12-03,
  depois de testar a fatia).** O service calcula `TextoNormalizado.chaveDeCategoria(nome)` (até a fatia 3, `CategoriaService.chaveDe`) sobre o nome já
  normalizado: sem acentos, em minúsculas e **só com letras**, sem dígitos, espaços, pontuação nem
  símbolos ([`classes.md`](../classes.md#services)). Depois, `CategoriaRepository.findByChave(chave)`:
  se já existe categoria com a mesma chave, a resposta é 409 com `Já existe a categoria
  "<nome gravado>".`, com o nome da categoria **que já existe**, entre aspas duplas. Com
  "Inclusão digital" gravada (chave "inclusaodigital"), são duplicatas "inclusão digital",
  "InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital", "Inclusão
  digital 2" e "Inclusão Digital 2026". A regra compara chaves inteiras, não procura um nome
  dentro do outro: com "Educação" gravada (chave "educacao"), criar "Educação financeira" (chave
  "educacaofinanceira") responde 201. A chave é gravada na coluna `categoria.chave`, junto do nome.
- **Corrida pelo nome (RS-16, RS-23, RF-09 / CA-16).** A gravação vai ao banco dentro da operação
  (`saveAndFlush`); se o banco recusar pela chave única `uk_categoria_chave` (ou pela
  `uk_categoria_nome`, que continua), a `DataIntegrityViolationException` vira
  `ConflitoException("Já existe uma categoria com este nome.")`, e a resposta é 409, nunca 500.
  Aqui a mensagem é a genérica, sem o nome: a recusa vem do índice sem que a categoria existente
  tenha sido lida, e depois da recusa do banco a transação não pode mais consultá-la (decisão do
  orquestrador da fatia 3, em 2026-12-03).
- **Histórico (RS-49, RF-09 / CA-10 e CA-12).** Na mesma transação, o service acrescenta um
  registro `CRIADA` a `decisao_categoria`, com o id da categoria gravada, o nome novo, o
  `usuarioId` da sessão e a data e a hora do `Clock`. Criar não pede motivo. Autor, data, ação,
  id ou `motivo` enviados no corpo são ignorados (RS-12): o `CategoriaRequest` só tem `nome`.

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
    U->>P: escolhe "Nova categoria", informa o nome e salva
    P->>A: post("/api/categorias", dados)
    A->>SEG: POST /api/categorias
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else perfil diferente de ADMIN (RS-10)
        SEG-->>A: 403
    else autorizado
        SEG->>C: criar(request, usuarioId)
        alt requisição sem corpo, nome ausente ou nome com mais de 200 caracteres no valor bruto (RS-16)
            C-->>A: 400 com campos (sem corpo, 400 no formato padrão, sem campos)
        else DTO válido
            C->>S: criar(request, usuarioId)
            S->>S: TextoNormalizado.normalizar(nome)
            alt nome normalizado vazio, fora de 3 a 60 caracteres ou sem letra (RS-16)
                S-->>C: CampoInvalidoException
                C-->>A: 400 com campos
            else nome válido
                S->>S: TextoNormalizado.chaveDeCategoria(nome)
                S->>RC: findByChave(chave)
                RC->>DB: SELECT categoria WHERE chave = ?
                alt já existe categoria com esta chave (RF-09 / CA-19)
                    S-->>C: ConflitoException com o nome da categoria gravada
                    C-->>A: 409
                else chave livre
                    S->>RC: saveAndFlush(categoria)
                    RC->>DB: INSERT categoria com nome e chave
                    alt o banco recusa pela chave única uk_categoria_chave ou uk_categoria_nome (RS-16, RS-23)
                        RC-->>S: DataIntegrityViolationException
                        S-->>C: ConflitoException com a mensagem sem o nome, e a transação é desfeita
                        C-->>A: 409
                    else gravada
                        S->>RD: save(decisaoCategoria)
                        RD->>DB: INSERT decisao_categoria com CRIADA, id da categoria, nome novo, id do ADMIN e data e hora
                        S-->>C: CategoriaResponse
                        C-->>A: 201 CategoriaResponse
                        A-->>P: categoria criada
                        P->>A: get("/api/categorias")
                        A-->>P: a lista, em ordem alfabética (UC-09)
                        P-->>U: fecha a janela e mostra "Categoria 'Educação financeira' criada." junto da linha nova
                    end
                end
            end
        end
    end
```

Ordem dentro de `CategoriaService.criar(request, usuarioId)`: normaliza o nome; nome vazio; tamanho
de 3 a 60; pelo menos uma letra; `TextoNormalizado.chaveDeCategoria(nome)`; nome repetido (`findByChave`, 409 com o nome da
categoria gravada); `saveAndFlush`, com o nome e a chave (409 com a mensagem sem o nome, se o banco
recusar); registro. Os três 400 do service saem por `CampoInvalidoException`, com o campo `nome`,
e não chamam nenhum repositório.

| Resposta | Quando | Critério |
|---|---|---|
| 201 `CategoriaResponse` | categoria criada, com o nome normalizado ("  Educação   financeira " grava e devolve "Educação financeira") e a chave "educacaofinanceira", e um registro `CRIADA` no histórico; a resposta traz só `id` e `nome`, nunca a chave; `GET /api/categorias` passa a trazê-la. Com "Educação" gravada, "Educação financeira" é aceita: as chaves são diferentes | RF-09 / CA-1, CA-10, CA-14, CA-19, RS-16, RS-49 |
| 400 `campos.nome` | `nome` ausente (`null`): "Informe o nome da categoria."; mais de 200 caracteres no valor bruto, mesmo só de espaços ou de U+200B: "O nome deve ter de 3 a 60 caracteres.", sem normalizar | RF-09 / CA-15, RS-16 |
| 400 `campos.nome` | depois de normalizado: vazio (`""`, `"   "`, só U+200B): "Informe o nome da categoria."; com 2 ou com 61 caracteres ("Ab", " Ab "): "O nome deve ter de 3 a 60 caracteres."; sem letra ("123", "---"): "Escreva o nome com pelo menos uma letra." | RF-09 / CA-3, CA-15, RS-16 |
| 400 | requisição sem corpo ou com corpo malformado: formato padrão, sem `campos` | RS-23 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO`; ou sem o token CSRF | RF-09 / CA-9, RS-10, RS-08 |
| 409 | `Já existe a categoria "Inclusão digital".`, com o nome da categoria gravada entre aspas duplas: `findByChave` encontrou uma categoria com a mesma chave. Com "Inclusão digital" gravada: "inclusão digital"; "Inclusão digital " e as demais formas com espaço a mais ou caractere invisível; "InclusaoDigital", "inclusao-digital", "INCLUSÃO DIGITAL!", "Inclusão.Digital", "Inclusão digital 2" e "Inclusão Digital 2026" | RF-09 / CA-2, CA-14, CA-19, RS-16 |
| 409 | "Já existe uma categoria com este nome.", sem o nome: o banco recusou a gravação pela chave única (dois pedidos ao mesmo tempo) | RF-09 / CA-16, RS-16, RS-23 |
| 500 | a gravação do registro do histórico falhou: a transação inteira é desfeita e a categoria não é criada; corpo no formato padrão, sem detalhe interno | RF-09 / CA-12, RS-23, RS-49 |

Em toda recusa (400, 401, 403, 409), nada é criado e o histórico não ganha registro
(RF-09 / CA-11, RS-49).

Na tela (`AdminCategoriasPage`, fatia 3; itens 3, 5, 8 e 9 de
[`cenarios/fatia-3.md`](../../cenarios/fatia-3.md)). É apresentação: fica aqui só o que tem texto
ou chamada à API.

| Regra | Como | Critério |
|---|---|---|
| Janela | um `Modal` "Nova categoria", com o aviso de RF-10 / CA-3 (`Alert`) e o campo "Nome"; sem campo "Motivo" | RF-09 / CA-13, RF-10 / CA-3 |
| Validação espelhada | antes de enviar, a tela confere o nome obrigatório, de 3 a 60 caracteres, contados em pontos de código (como o servidor conta) depois de aparar as pontas e de reduzir espaços seguidos, e com pelo menos uma letra (`validarCategoria`, de `regrasDaCategoria.js`); com erro, a mensagem aparece junto ao campo e a API não é chamada. A tela **não** tira caracteres invisíveis, **não** confere o teto de 200 e **não** calcula a chave: envia o nome como foi digitado, e quem normaliza, limita e compara é o servidor | RS-17 |
| 400 e 409 | a mensagem da API aparece junto ao campo "Nome", com o foco nele; no 409, o texto é o da resposta (`Já existe a categoria "Inclusão digital".` ou, na corrida, "Já existe uma categoria com este nome."), exibido como texto | RF-09 / CA-2, CA-15, CA-16, CA-19, RS-20 |
| Sucesso | a página pede a lista de novo e mostra `Categoria "Educação financeira" criada.` num `Toast` no lugar, junto da linha nova, com o foco no "Editar" dela | RF-09 / CA-1 |
| Falha de rede, 5xx ou 20 s sem resposta | a página pede a lista de novo e a janela mostra "Não foi possível confirmar se a categoria foi criada. Confira na lista antes de tentar de novo." | RF-09 / CA-16, RNF-10 / CA-16 |

O nome da categoria é texto escrito pelo `ADMIN` e exibido como texto, nunca como HTML (RS-20).
