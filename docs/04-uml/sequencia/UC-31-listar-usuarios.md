# UC-31 — Listar usuários

| | |
|---|---|
| Ator | Admin |
| Requisitos | RF-25 (CA-1, CA-5, CA-11 a CA-14, CA-16 e CA-17; CA-9, CA-10 e CA-15, só na tela; CA-18, o 409 do [UC-32](UC-32-desativar-ou-reativar-usuario.md) mostrado junto do item), RF-27 (CA-2); RNF-10 (CA-8, CA-12), só na tela |
| Segurança | RS-06, RS-07, RS-08, RS-09, RS-10, RS-16, RS-17, RS-18, RS-22, RS-23, RS-26, RS-33 |
| Endpoint | `POST /api/usuarios/busca?page=&size=`, com `situacao`, `perfil` e `busca` no corpo |
| Perfil | `ADMIN` |
| Página | `AdminUsuariosPage` |

**Fatia 6 (itens 3 e 19 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do usuário
em 2026-12-04).** O `UsuarioResumoResponse` continua com `id`, `nome`, `email`, `perfil` e
`ativo`, e **não** traz o histórico de desativação, que não tem rota de consulta (RS-51). No item
do `ADMIN` da sessão (`id` igual ao do usuário do `SessaoProvider`), "Esta é a sua conta." aparece
no lugar do botão "Desativar" (RF-25 / CA-10); o `perfil` de cada item é o que a janela de
desativação usa para o texto da organização, e o resultado de desativar ou reativar aparece junto
do item, sem nova chamada a esta rota ([UC-32](UC-32-desativar-ou-reativar-usuario.md)).

**Publicação de teste (plano aprovado pelo usuário em 2026-12-05; pendência do PR #27; PT-9 e
PT-10 de [`03-seguranca.md`](../../03-seguranca.md)).** A lista ganha dois filtros e uma busca,
todos opcionais e combináveis: `situacao` (`ATIVAS`, que é o padrão quando o campo não vem,
`DESATIVADAS` ou `TODAS`), `perfil` (`CIDADAO`, `ORGANIZACAO` ou `ADMIN`) e `busca`, um trecho de
2 a 254 caracteres do nome ou do e-mail. A resposta não muda de formato, e `page`, `size` e a
ordem do servidor continuam como eram (RS-26). Duas mudanças no que já existia:

- **A rota trocou.** O termo da busca é o nome ou o e-mail de alguém, e o RS-33 não deixa dado
  pessoal viajar em URL: na consulta de um `GET` ele ficaria no registro de acesso do Netlify e do
  Northflank. Por isso a lista passa a ser pedida por `POST /api/usuarios/busca`, com os filtros e
  o termo no corpo (`BuscaUsuariosRequest`), e `GET /api/usuarios` **deixa de existir**: a lista
  tem um caminho só, e o total de endpoints não muda. A operação só lê, mas, por ser `POST`, pede
  o token CSRF (RS-08). É o mesmo endpoint 8 de
  [`05-arquitetura.md`](../../05-arquitetura.md#endpoints), com outro verbo e outra rota.
- **Sem filtro, só as contas ativas.** Antes a lista trazia todas.

O `ADMIN` vê de cada usuário só nome, e-mail, perfil e situação. O `UsuarioResumoResponse` não tem
senha, hash nem data de nascimento (RS-22, RNF-04). A lista é paginada e a ordem é a do servidor:
o parâmetro `sort` do cliente é ignorado, como exige o RS-26, para que ninguém ordene a lista
pela coluna da senha; pelo mesmo motivo, a busca só compara com o nome e com o e-mail, que a
resposta já mostra (RS-16). Quem excluiu a própria conta não aparece, porque a linha foi apagada
(RF-27 / CA-2).

```mermaid
sequenceDiagram
    actor U as Admin
    participant P as AdminUsuariosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: abre a lista (sem filtro no endereço, com a situação "Ativas"), escolhe situação ou perfil, busca por nome ou e-mail, ou troca de página
    alt termo com 1 caractere ou com mais de 254, conferido na tela (RS-17)
        P-->>U: "A busca deve ter de 2 a 254 caracteres." junto do campo, sem chamar a API
    else filtros aceitos pela tela
        P->>A: post("/api/usuarios/busca?page=" + page, filtros)
        A->>SEG: POST /api/usuarios/busca
        alt sem sessão ou sessão inválida (RS-06, RS-09)
            SEG-->>A: 401
        else sem o token CSRF (RS-08)
            SEG-->>A: 403
        else perfil diferente de ADMIN (RS-10)
            SEG-->>A: 403
        else autorizado
            SEG->>C: listar(request, pageable)
            alt situacao ou perfil fora da lista (RS-16, RS-23)
                C-->>A: 400 com campos.situacao ou campos.perfil e "Escolha uma das opções da lista."
            else busca com mais de 254 caracteres no valor recebido (RS-16)
                C-->>A: 400 com campos.busca e "A busca deve ter de 2 a 254 caracteres."
            else DTO válido
                C->>S: listar(request, pageable)
                alt busca com 1 caractere depois de aparada (RS-16)
                    S-->>C: CampoInvalidoException
                    C-->>A: 400 com campos.busca e "A busca deve ter de 2 a 254 caracteres."
                    A-->>P: erro 400
                    P-->>U: a mensagem junto do campo de busca
                else busca ausente, vazia ou de 2 a 254 caracteres
                    Note over S: situacao ausente ou ATIVAS vira ativo verdadeiro, DESATIVADAS vira falso e TODAS vira nulo.<br/>A busca é aparada e passada a minúsculas, e a vazia vira nula
                    S->>RU: listarComFiltros(ativo, perfil, busca, pageable)
                    RU->>DB: SELECT usuario WHERE ativo = ? AND perfil = ? AND (nome LIKE ? OR email LIKE ?) ORDER BY id, sem a condição de cada filtro nulo
                    S-->>C: página de UsuarioResumoResponse
                    C-->>A: 200 página de UsuarioResumoResponse
                    A-->>P: página de usuários
                    P-->>U: nome, e-mail, perfil e situação de cada usuário, ou a mensagem de lista vazia
                end
            end
        end
    end
```

`filtros` é `{ situacao, perfil, busca }`: `situacao` vai sempre; `perfil` e `busca`, só quando
escolhidos (campo ausente não entra no JSON). A página chama `usuarioService.listar(filtros, page)`,
que monta o caminho: ele leva só `page`, que é `pagina - 1`, porque o `post` do `apiClient` não
recebe parâmetros de consulta. O
corpo é obrigatório e pode ser `{}`: sem corpo, ou com JSON que não se lê, a resposta é o 400 que
o Spring já dá para corpo malformado. O service monta o `PageRequest` com o número e o tamanho da
página e a ordem fixa `id` crescente, sem repassar o `sort` do cliente.

| Resposta | Quando | Critério |
|---|---|---|
| 200 | página de usuários, sem senha e sem data de nascimento; sem `situacao`, só as contas ativas; `DESATIVADAS` traz só as desativadas, e `TODAS`, as duas; com `perfil`, só as contas daquele perfil; sem nenhum resultado, a página vem vazia, também com 200 | RF-25 / CA-1, CA-11, RS-16, RS-22 |
| 200 | com `busca` de 2 a 254 caracteres: só as contas cujo nome **ou** e-mail contém o trecho, sem diferenciar maiúsculas de minúsculas (no nome, também sem diferenciar acentos, pelo agrupamento da coluna); `%`, `_`, aspas e o caractere de escape valem como texto; `busca` ausente, nula, vazia ou só de espaços vale como sem busca | RF-25 / CA-1, CA-13, RS-16, RS-18 |
| 400, com `campos.situacao` ou `campos.perfil` e "Escolha uma das opções da lista." | `situacao` fora de `ATIVAS`, `DESATIVADAS` e `TODAS`, ou `perfil` fora de `CIDADAO`, `ORGANIZACAO` e `ADMIN`; a resposta não repete o valor recebido nem traz nome de enumeração, de classe ou de pacote | RF-25 / CA-12, RS-16, RS-23 |
| 400, com `campos.busca` e "A busca deve ter de 2 a 254 caracteres." | `busca` com mais de 254 caracteres no valor recebido, contados antes de aparar (2 letras seguidas de 253 espaços são recusadas), conferido no DTO; ou com 1 caractere depois de aparada, conferido no service. A resposta não repete o termo | RF-25 / CA-14, RS-16, RS-23, RS-33 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RF-25 / CA-11, RS-08 |
| 403 | perfil `CIDADAO` ou `ORGANIZACAO` | RF-25 / CA-5, RS-10 |

`size` acima de 50 é atendido com 50, e o `sort` do cliente é ignorado, com qualquer combinação
de filtros (RS-26; RF-25 / CA-16). Nenhuma rota deixa o `ADMIN` excluir a conta de outra pessoa:
`DELETE /api/usuarios/{id}` não existe, e a exclusão é só a da própria conta
([UC-08](UC-08-excluir-conta.md); RF-25 / CA-17). Os 400 usam o que o `ApiExceptionHandler` já faz para DTO inválido e para
`CampoInvalidoException` (tabela "Exceção e resposta" de
[`../classes.md`](../classes.md#segurança-inicialização-e-erros)): nenhum tratador novo. O termo
nunca vai para o log, nem quando é recusado (RS-33). No `SecurityConfig`, a regra de perfil de
`GET /api/usuarios` dá lugar à de `POST /api/usuarios/busca`, só `ADMIN`: a busca não herda a
regra de `POST /api/usuarios`, que é o cadastro público (RS-09), e os 13 pares públicos não mudam.

Na tela (`AdminUsuariosPage`), os filtros seguem a regra comum das listas
([UC-10](UC-10-buscar-oportunidades.md), [UC-25](UC-25-listar-organizacoes.md); RNF-10 / CA-12),
menos o termo da busca:

| Regra | Como | Critério |
|---|---|---|
| Situação, perfil e página no endereço | `/admin/usuarios?situacao=DESATIVADAS&perfil=ORGANIZACAO&pagina=2`, lidos e escritos com `useSearchParams`. Sem `situacao` no endereço, o filtro mostra "Ativas" e `filtros` leva `situacao` igual a `ATIVAS`; sem `perfil`, "Todos os perfis", e `filtros` não leva `perfil`. Valor fora da lista no endereço vale como ausente e não chega à API. Recarregar, voltar pelo navegador ou abrir o endereço em outra aba traz os mesmos filtros e a mesma página. Página além da última no endereço (`pagina=5` com uma página só) mostra a última, trocando a entrada do histórico; "Buscar" que não muda o endereço não cria entrada no histórico | RF-25 / CA-12, CA-15; RNF-10 / CA-12 |
| O termo fica só na memória da tela | o termo aplicado é estado da página: **não** vai para o endereço (que o navegador guarda no histórico e envia à hospedagem ao recarregar), nem para `localStorage` ou `sessionStorage`, e a chamada o leva só no corpo. Recarregar a página volta à lista sem busca, com os filtros e a página do endereço | RF-25 / CA-15; RS-33, RS-07 |
| Busca aplicada só pela pessoa | o campo "Buscar por nome ou e-mail" (dica: "Digite pelo menos 2 letras ou números.") vira chamada com o botão "Buscar" ou `Enter`, nunca a cada letra digitada; o texto é aparado, e vazio tira a busca. Escolher situação ou perfil aplica também o texto que está no campo. Com uma busca aplicada, apagar o campo ou `Esc` nele esvazia o campo e tira a busca, sem "Buscar". Com 1 caractere ou com mais de 254, "A busca deve ter de 2 a 254 caracteres." aparece junto do campo e a API não é chamada; quando a recusa vem da troca de filtro, o foco vai para o campo | RF-25 / CA-14, CA-15; RS-17 |
| O 400 da API em `campos.busca` | a mensagem aparece só junto do campo: sem a mensagem de erro de carga e sem "Tentar de novo", com a lista anterior ainda na tela; sair do campo não apaga a mensagem que veio do servidor | RF-25 / CA-14; RS-16, RS-17 |
| Mudar filtro ou busca volta à página 1 | escolher situação ou perfil, ou aplicar uma busca, tira `pagina` do endereço | RF-25 / CA-15; RNF-10 / CA-12 |
| Anúncio do resultado (`/gate`; apresentação, sem chamada nova) | logo acima da lista, na região `role="status"` que anuncia "Carregando...": "3 usuários encontrados." ou "1 usuário encontrado.", com o total do filtro (`totalElementos`), não o da página, depois de abrir, de buscar, de mudar um filtro, de "Limpar filtros" e de trocar de página; com a lista vazia, a região anuncia a mensagem de lista vazia. Abaixo de 768 px, "Buscar" rola a página até essa linha só quando a resposta chega, e a troca de página termina no início da lista; a navegação que muda o endereço não leva a página ao topo. É o padrão da `BuscaPage` ([UC-10](UC-10-buscar-oportunidades.md), linha "Anúncio do resultado"; RF-15 / CA-12) | RF-25 / CA-15, CA-16; RNF-10 / CA-8, CA-12 |
| Lista vazia | sem filtro além do padrão e sem busca, "Nenhum usuário cadastrado ainda."; com filtro ou busca, "Nenhum usuário encontrado. Mude os filtros ou a busca." e o botão "Limpar filtros", que volta a "Ativas" e "Todos os perfis", sem busca e na página 1 | RF-25 / CA-15; RNF-10 / CA-8 |
| Um título só | só o título da página tem o texto "Usuários": a lista não repete o título num subtítulo | RF-25 / CA-15, CA-16 |
| Sem excluir | cada linha ou cartão tem só "Desativar" ou "Reativar" (ou "Esta é a sua conta."): não há botão nem link de excluir | RF-25 / CA-17 |
| Depois de desativar ou reativar | o item é trocado pela resposta do [UC-32](UC-32-desativar-ou-reativar-usuario.md), sem nova chamada a esta rota: no filtro "Ativas", a conta que acabou de ser desativada continua na tela, já com "Reativar", até a lista ser pedida de novo. O 409 da reativação de uma conta `ADMIN` antiga aparece junto do item, que continua "Inativo" (UC-32) | RF-25 / CA-9, CA-15, CA-18 |
| Paginação | o `Pagination` de 20 por página, que mantém os filtros e o termo aplicado | RF-25 / CA-16; RNF-10 / CA-8, CA-12 |

**Registrado para o usuário conferir no PR** (PT-9 de [`03-seguranca.md`](../../03-seguranca.md),
decidido em 2026-12-05 pela recomendação mais segura). O plano falava em
`GET /api/usuarios?situacao=&perfil=&busca=`, com a busca também no endereço da tela. Se o usuário
aceitar o risco de o termo ficar na URL, o contrato volta ao `GET`, com os três filtros na
consulta e a busca no endereço da tela, sem o `BuscaUsuariosRequest` e sem o ramo do token CSRF; o
repository e as demais regras ficam como estão.
