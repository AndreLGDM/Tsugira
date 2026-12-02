# UC-11 — Ver detalhe da oportunidade

| | |
|---|---|
| Ator | Visitante e todos os perfis |
| Requisitos | RF-16 (CA-1 a CA-6), RF-17 (CA-1), RF-08 (CA-5), RF-14 (CA-1) |
| Segurança | RS-09, RS-14, RS-20, RS-21, RS-22 |
| Endpoint | `GET /api/oportunidades/{id}` |
| Perfil | público |
| Página | `OportunidadeDetalhePage`; também `OportunidadeFormPage`, para carregar a edição |

O detalhe só existe para oportunidade **disponível**: a removida e a de organização não aprovada
respondem 404, igual a um identificador que não existe (RS-14). A oportunidade encerrada continua
visível, com "Inscrições encerradas" no lugar do botão. A resposta é igual para todos: não diz
quem está logado nem traz dado de usuário (RS-22,
[ADR-016](../../decisoes/ADR-016-operacao-publica-ignora-cookie-de-sessao.md)). Quando quem abre
a página é um `CIDADAO`, a página faz uma segunda chamada, protegida, para saber se ele já está
inscrito (RF-16 / CA-3): é o [UC-22](UC-22-listar-minhas-inscricoes.md) com o filtro
`oportunidadeId`.

```mermaid
sequenceDiagram
    actor U as Pessoa
    participant P as OportunidadeDetalhePage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OportunidadeController
    participant S as OportunidadeService
    participant ROP as OportunidadeRepository
    participant DB as MySQL
    U->>P: abre o detalhe de uma oportunidade
    P->>A: get("/api/oportunidades/{id}")
    A->>SEG: GET /api/oportunidades/{id}
    SEG->>C: detalhar(id)
    C->>S: detalhar(id)
    S->>ROP: findByIdAndRemovidaFalseAndOrganizacaoStatus(id, StatusOrganizacao.APROVADA)
    ROP->>DB: SELECT oportunidade WHERE id = ? AND removida = false AND status da organização = APROVADA
    alt não existe, foi removida ou a organização não está aprovada (RS-14)
        S-->>C: NaoEncontradoException
        C-->>A: 404
        A-->>P: erro 404
        P-->>U: "Oportunidade não encontrada."
    else disponível
        S-->>C: OportunidadeDetalheResponse
        C-->>A: 200 OportunidadeDetalheResponse
        A-->>P: oportunidade
        opt quem está logado é CIDADAO e a oportunidade está aberta
            P->>A: get("/api/inscricoes/minhas", parametros)
            A-->>P: página com zero ou uma inscrição (UC-22)
        end
        P-->>U: dados completos, aviso contra golpe e a ação cabível
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | oportunidade disponível, aberta ou encerrada | RF-16 / CA-1, CA-4 |
| 400 | `id` que não é número | RS-16 |
| 404 | não existe, foi removida ou a organização deixou de estar aprovada | RF-16 / CA-5, RF-08 / CA-5, RF-14 / CA-1, RS-14 |

O que a página mostra a partir da resposta e da sessão, sem outra regra no backend:

| Situação | O que aparece | Critério |
|---|---|---|
| sempre | "As oportunidades do Tsugira são gratuitas: você não precisa pagar nada. Desconfie de quem pedir pagamento, senha ou foto de documento." | RF-16 / CA-6 |
| `aberta` falso | "Inscrições encerradas", sem botão | RF-16 / CA-4 |
| visitante, `aberta` verdadeiro | botão "Inscrever-se", que leva ao login | RF-16 / CA-1 |
| `CIDADAO` sem inscrição | botão "Inscrever-se", que abre o formulário do [UC-21](UC-21-inscrever-se.md) | RF-16 / CA-2 |
| `CIDADAO` já inscrito | "Você já está inscrito nesta oportunidade." | RF-16 / CA-3 |
| `ADMIN` | "Remover oportunidade" ([UC-18](UC-18-remover-oportunidade.md)); nenhum outro perfil vê a ação nesta página | RF-18 / CA-1, CA-2 |
| `publicoPrioritario` é `MULHERES` | selo "Para mulheres" | RF-17 / CA-1 |
| `link` começa com `https://` | link em nova aba, com `rel="noopener noreferrer"`; qualquer outro valor não vira link | RF-16 / CA-1, RS-21 |
