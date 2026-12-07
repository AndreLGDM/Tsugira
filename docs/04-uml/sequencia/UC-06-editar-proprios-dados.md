# UC-06 — Editar os próprios dados

| | |
|---|---|
| Ator | Cidadão, Organização, Admin |
| Requisitos | RF-05 (CA-2, CA-5; CA-11 e CA-12, só na tela); RF-06 (CA-8), só na tela |
| Segurança | RS-06, RS-08, RS-09, RS-11, RS-12, RS-16, RS-22, RS-34 |
| Endpoint | `PUT /api/usuarios/eu` |
| Perfil | qualquer perfil autenticado |
| Página | `MeusDadosPage` |

**Fatia 6 (itens 20 e 29 de [`cenarios/fatia-6.md`](../../cenarios/fatia-6.md), decisão do
usuário em 2026-12-04; só apresentação, sem chamada nova).** A `MeusDadosPage` tem três partes,
nesta ordem: o formulário dos dados, o de troca de senha ([UC-07](UC-07-trocar-senha.md)) e, no
fim, a seção "Excluir conta" ([UC-08](UC-08-excluir-conta.md)), que o `ADMIN` não vê. Cada
resultado aparece junto do botão do próprio formulário: "Dados atualizados." num `Toast` junto de
"Salvar", o erro de envio junto do mesmo botão e o erro de campo junto do campo; nenhuma mensagem
de um formulário aparece no outro (RF-05 / CA-11). Os campos "E-mail" e "Data de nascimento",
somente leitura, têm cada um a sua dica, ligada ao campo por `aria-describedby` (RF-05 / CA-12).

**Fase 6 (item 4 de [`cenarios/fase-6.md`](../../cenarios/fase-6.md), decisão do usuário em
2026-12-06; só apresentação, sem chamada nova).** Para `CIDADAO` e `ORGANIZACAO`, as dicas são "O
e-mail não pode ser trocado. Se estiver errado, veja o que fazer na Ajuda." e "A data de
nascimento não pode ser trocada. Se estiver errada, veja o que fazer na Ajuda.", com "veja o que
fazer na Ajuda" como link para `/ajuda#email-ou-data-errados`, o caso "Cadastrei o e-mail ou a
data de nascimento errados" ([UC-42](UC-42-consultar-ajuda.md)), que abre com o foco no título
dele. Para o `ADMIN`, que não tem esse caso na Ajuda, as dicas não têm link: "O e-mail do
administrador é definido na instalação e não pode ser trocado aqui." e "A data de nascimento do
administrador é definida na instalação e não pode ser trocada aqui.". A página escolhe o texto por
`usuario.perfil`, que já tem. (Antes: "O e-mail não pode ser trocado. Se estiver errado, veja a
página Ajuda.", e o mesmo para a data, com "Ajuda" como link para `/ajuda`, para todos os perfis.)

Só o nome é editável. O `UsuarioRequest` tem apenas `nome`: se o corpo trouxer `email`,
`dataNascimento` ou `perfil`, esses campos são ignorados e os valores gravados continuam os mesmos
(RF-05 / CA-5, RS-12, RS-34). A rota não recebe id (RS-11, caso e).

```mermaid
sequenceDiagram
    actor U as Pessoa autenticada
    participant P as MeusDadosPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as UsuarioController
    participant S as UsuarioService
    participant RU as UsuarioRepository
    participant DB as MySQL
    U->>P: altera o nome e salva
    P->>A: put("/api/usuarios/eu", dados)
    A->>SEG: PUT /api/usuarios/eu
    alt sem sessão ou sessão inválida (RS-06, RS-09)
        SEG-->>A: 401
    else sessão válida
        SEG->>C: atualizarEu(request, usuarioId)
        alt nome vazio ou fora de 2 a 120 caracteres (RS-16)
            C-->>A: 400 com campos
        else nome válido
            C->>S: atualizarEu(request, usuarioId)
            S->>RU: findById(usuarioId)
            RU->>DB: SELECT usuario WHERE id = ?
            alt nome aparado com menos de 2 caracteres, inclusive o nome só de espaços não separáveis (RS-16, correção do /gate da fatia 6)
                S-->>C: CampoInvalidoException("nome", "O nome deve ter de 2 a 120 caracteres.")
                C-->>A: 400 com campos.nome, e nada é gravado
                A-->>P: erro com campos
                P-->>U: a mensagem junto do campo "Nome"
            else nome aparado com 2 caracteres ou mais
                S->>RU: save(usuario)
                RU->>DB: UPDATE usuario SET nome = ?, com o nome aparado
                S-->>C: UsuarioResponse
                C-->>A: 200 UsuarioResponse
                A-->>P: usuário atualizado
                P-->>U: "Dados atualizados."
            end
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 200 | nome alterado; `email`, `dataNascimento` e `perfil` do corpo, se vierem, não têm efeito | RF-05 / CA-2, CA-5, RS-12 |
| 400 `campos.nome` | nome fora das regras: vazio ou fora de 2 a 120 caracteres no DTO; ou, no service, aparado das pontas (espaço comum e U+00A0) com menos de 2 caracteres (`"  M  "`, ou só U+00A0): "O nome deve ter de 2 a 120 caracteres.", como no cadastro (RF-01 / CA-21). Com `"  Maria Souza  "`, 200 e o nome gravado é `Maria Souza` | RS-16, RF-05 / CA-2 |
| 401 | sem sessão ou sessão inválida | RS-06, RS-09 |
| 403 | sem o token CSRF | RS-08 |

Depois do 200, a página mostra os dados da resposta; o `SessaoProvider` não muda, porque nenhuma
tela exibe o nome guardado na sessão (fatia 6). A resposta é o mesmo
`UsuarioResponse` do UC-05, com a data de nascimento: é a tela "Meus dados" da própria pessoa
(RS-22). Login e cadastro é que não a trazem.

Na tela (`MeusDadosPage`, fatia 6), sem mudar a chamada: o 401 de "Salvar" com o nome alterado
(sessão vencida) não abre "Sair sem salvar?"; a página guarda o rascunho com `guardarRascunho`,
**sem nenhum campo de senha**, e, depois de a pessoa entrar de novo com a mesma conta, "Meus
dados" volta com "Maria Souza Lima" no nome, os campos de senha vazios, nada enviado e "Mantivemos
o que você tinha preenchido. Confira e envie de novo."; outra conta não vê nada de Maria (RF-06 /
CA-8, RS-07; percurso no
[trecho comum](transversal-cadeia-de-seguranca.md#3-sessão-expirada-no-frontend)).
