# UC-12 — Ver indicadores

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-26 (CA-1, CA-2; CA-3 a CA-5, só na tela); RNF-10 (CA-6, CA-8, CA-16), só na tela; RNF-08 (CA-5: a linha de site de teste, diagrama 2; até a busca ampliada, a faixa fixa do antigo CA-4) |
| Segurança | RS-09, RS-14, RS-18, RS-22, RS-26, RS-27, RS-56 (a linha de site de teste) |
| Endpoint | `GET /api/indicadores` |
| Perfil | público |
| Página | `IndicadoresPage`; desde a publicação de teste, também o `Layout` de `App.jsx` |

**Fatia 6 (item 22 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do usuário em
2026-12-04; só apresentação, sem mudança na chamada nem na resposta).** Na `IndicadoresPage`:
"Carregando..." anunciado enquanto a API não responde e, com erro de rede, 5xx ou 20 s sem
resposta, "Não foi possível carregar. Verifique sua conexão e tente de novo." com "Tentar de
novo", pelos mesmos `MSG_CARREGAR_FALHOU` e `ErroAoCarregar` da busca (RF-26 / CA-3). Os números
saem em duas tabelas, com `caption` "Oportunidades abertas por categoria" e "Oportunidades abertas
por público prioritário", cabeçalhos "Categoria" (ou "Público prioritário") e "Oportunidades", as
linhas na ordem do filtro da busca e o público com os textos de `PUBLICO_PRIORITARIO`, de
`textosDeLista.js`, nunca com o código (RF-26 / CA-4). Cada tabela mostra só as linhas com
contagem maior que 0; as de contagem 0 viram uma única linha abaixo dela, "Sem oportunidades no
momento: Emprego e renda, Orientação jurídica e Qualificação profissional."; sem zero, a linha não
aparece (RF-26 / CA-5). Com tudo em 0, só "Ainda não há oportunidades publicadas.", sem tabelas
(RF-26 / CA-2). A API continua devolvendo todas as categorias e todos os públicos, inclusive os
de contagem 0: quem agrupa é a tela.

A página mostra quantas oportunidades existem por categoria e por público prioritário. A contagem
considera as mesmas oportunidades da busca pública: disponíveis e abertas (RS-14). Toda categoria
e todo público aparecem, mesmo com contagem zero. **Correção do `/gate` da fatia 6:** o service
faz **duas consultas agrupadas** (`group by` por categoria e por público prioritário), no lugar de
uma contagem por categoria e uma por público; categoria ou público sem oportunidade não vem nelas,
e o service completa os zeros **em memória**, partindo da lista de categorias (na ordem do nome)
e dos sete valores de `PublicoPrioritario` (na ordem da enumeração). A resposta não muda. Não há
dado de pessoa: são contagens de oportunidades (RNF-04, RS-22).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as IndicadoresPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as IndicadorController
    participant S as OportunidadeService
    participant RC as CategoriaRepository
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: abre a página de indicadores
    P->>A: get("/api/indicadores")
    A->>SEG: GET /api/indicadores
    SEG->>C: consultar()
    C->>S: calcularIndicadores(demonstracao)
    S->>RC: findAllByOrderByNomeAsc()
    RC->>DB: SELECT categoria ORDER BY nome
    S->>ROP: contarDisponiveisAbertasAgrupadasPorCategoria(hoje)
    ROP->>DB: SELECT categoria_id, COUNT de oportunidade disponível e aberta GROUP BY categoria_id
    ROP-->>S: linhas [categoriaId, total], só das categorias com oportunidade
    S->>ROP: contarDisponiveisAbertasAgrupadasPorPublicoPrioritario(hoje)
    ROP->>DB: SELECT publico_prioritario, COUNT de oportunidade disponível e aberta GROUP BY publico_prioritario
    ROP-->>S: linhas [publicoPrioritario, total], só dos públicos com oportunidade
    Note over S: completa os zeros em memória: cada categoria (na ordem do nome) e cada valor de PublicoPrioritario recebe o total da sua linha, ou 0
    S-->>C: IndicadoresResponse
    C-->>A: 200 IndicadoresResponse
    A-->>P: contagens
    alt todas as contagens são zero
        P-->>U: "Ainda não há oportunidades publicadas."
    else há oportunidades
        P-->>U: contagem por categoria e por público prioritário
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | sempre: `porCategoria` e `porPublicoPrioritario`, com zero onde não há oportunidade; desde a publicação de teste, também `demonstracao`, verdadeiro só quando `DEMO_ATIVA` é `true` no ambiente do backend | RF-26 / CA-1, CA-2; RNF-08 / CA-5 |

Não há fluxo 400, 401, 403, 404 nem 409: a operação é pública, só de leitura e sem parâmetros.
No diagrama, `demonstracao` é o valor de `DEMO_ATIVA` que o `IndicadorController` recebe do
ambiente (falso quando a variável não existe); o service só o copia para a resposta.
Desde a correção do `/gate` da fatia 6, são três consultas por requisição (as categorias e as duas
agrupadas), qualquer que seja o número de categorias; antes eram 13 com os dados iniciais, uma por
categoria e uma por público. Conferir na documentação oficial da biblioteca, antes do código, o
retorno `List<Object[]>` de uma `@Query` JPQL com `group by`.

## 2. Aviso de demonstração

**Publicação de teste (decisão 6 de
[`cenarios/publicacao-de-teste.md`](../../cenarios/publicacao-de-teste.md), 2026-12-05; PT-12 de
[`03-seguranca.md`](../../03-seguranca.md)).** Com `DEMO_ATIVA=true`, toda tela mostra o aviso
fixo "Site de demonstração: as oportunidades são fictícias.". O sinal chega à tela **sem operação
pública nova e sem prefixo novo no build** (RS-09, RS-27): é o campo `demonstracao` desta mesma
resposta, que o `Layout` de `App.jsx` lê ao carregar o site. `DEMO_ATIVA` não é segredo.

**Busca ampliada (decisão do usuário em 2026-12-05, itens 1 e 4 de
[`cenarios/busca-ampliada.md`](../../cenarios/busca-ampliada.md); revê a decisão 6 acima; RNF-08 /
CA-5, [RS-56](../../03-seguranca.md#rs-56)).** A faixa fixa do topo **saiu**: empurrava o
conteúdo. A chamada, o método e a resposta deste diagrama **não mudam**; muda só o que a tela faz
com o campo. Com `demonstracao` verdadeiro, a linha de site de teste ("Site de teste: as
oportunidades são exemplos e as contas podem ser apagadas. Não use seus dados verdadeiros.")
aparece **no rodapé** de toda tela e **junto do aviso de privacidade dos dois cadastros**, sem
empurrar conteúdo; o texto do aviso de privacidade (RS-31) não muda. O `Layout` continua sendo o
único que chama a API: entrega o valor ao `Footer` e às páginas de cadastro, sem chamada nova
([componentes](../classes.md#componentes-reutilizáveis)). Este `demonstracao` é o do **site**
(`DEMO_ATIVA`); o de cada **oportunidade**, que marca o cartão e o detalhe, é outro campo, de
`OportunidadeResponse` e de `OportunidadeDetalheResponse`, calculado pela organização dona e
independente de `DEMO_ATIVA` ([UC-10](UC-10-buscar-oportunidades.md),
[UC-11](UC-11-ver-detalhe-da-oportunidade.md); RS-56).

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant L as Layout
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as IndicadorController
    participant S as OportunidadeService
    U->>L: abre qualquer endereço do site
    L->>A: get("/api/indicadores")
    alt a chamada falha (rede, 5xx ou 20 s sem resposta)
        A-->>L: erro
        L-->>U: nenhum aviso e nenhuma mensagem de erro. O Layout chama de novo na próxima mudança de rota
    else a API responde
        A->>SEG: GET /api/indicadores
        SEG->>C: consultar()
        C->>S: calcularIndicadores(demonstracao)
        Note over S: as mesmas três consultas do diagrama 1
        S-->>C: IndicadoresResponse
        C-->>A: 200 IndicadoresResponse
        A-->>L: IndicadoresResponse
        alt demonstracao verdadeiro
            L-->>U: a linha de site de teste, no rodapé de toda tela e junto do aviso de privacidade dos dois cadastros, até o site ser recarregado
        else demonstracao falso
            L-->>U: nenhum aviso
        end
    end
```

| Regra | Como | Origem |
|---|---|---|
| Uma resposta por carga do site | o `Layout` chama `indicadorService.consultar()` ao montar; enquanto não tiver uma resposta, chama de novo a cada mudança de rota; depois da primeira resposta, não chama mais. Assim a API que estava subindo na primeira tentativa não esconde o aviso pelo resto da visita | RNF-08 / CA-5 (decisão 6; item 12 dos cenários da publicação de teste) |
| Falha silenciosa | o erro desta chamada não vira mensagem: quem avisa a falha da API é a tela que a pessoa abriu. Um 401 não acontece, porque a operação é pública | RNF-08 / CA-5; RNF-10 |
| A linha de site de teste (revisto na busca ampliada) | sai a faixa fixa "Site de demonstração: as oportunidades são fictícias." do topo. No lugar, a linha de RNF-08 / CA-5 no rodapé (`Footer`, que recebe `demonstracao` do `Layout`) e junto do aviso de privacidade da `CadastroCidadaoPage` e da `CadastroOrganizacaoPage`; sem botão de fechar, sem receber o foco e sem região viva. Elemento, posição e estilo são de tela | RNF-08 / CA-5 (item 4 dos cenários da busca ampliada); RS-56, RS-31 |
| Só o campo `demonstracao` é lido | as contagens desta resposta não são usadas pelo `Layout`; a `IndicadoresPage` continua fazendo a própria chamada | — |

Custo conhecido: uma chamada a mais por carga do site, com as três consultas do diagrama 1. Se
pesar na publicação, o sinal ganha operação própria, e o RS-09 muda antes (PT-12).
