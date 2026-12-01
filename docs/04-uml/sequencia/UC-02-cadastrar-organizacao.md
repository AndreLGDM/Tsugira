# UC-02 — Cadastrar organização

| | |
|---|---|
| Ator | Visitante |
| Requisitos | RF-03 (CA-1 a CA-6), RF-02 (CA-5) |
| Segurança | RS-01, RS-02, RS-08, RS-12, RS-16, RS-17, RS-21, RS-22, RS-23, RS-30, RS-31, RS-33, RS-34 |
| Endpoint | `POST /api/organizacoes` |
| Perfil | público |
| Página | `CadastroOrganizacaoPage` |

Em um único passo, o cadastro cria o usuário responsável e a organização. O corpo tem duas
partes: `responsavel`, com os mesmos campos e as mesmas regras do UC-01, e `organizacao`. O
`OrganizacaoService` cria o usuário pelo mesmo `UsuarioService.criarUsuario` do UC-01, agora com
`Perfil.ORGANIZACAO`, e grava a organização na **mesma transação**: se a idade, o e-mail ou
qualquer gravação falhar, não fica nem usuário nem organização (RF-02 / CA-5). A organização
nasce sempre `PENDENTE`: `status` no corpo é ignorado. O campo `perfil` é **recusado com 400 nos
dois lugares** em que pode vir, no nível de cima do corpo e dentro de `responsavel`
(RF-03 / CA-6, RS-12,
[ADR-015](../../decisoes/ADR-015-campo-perfil-recusado-no-cadastro.md)). A resposta é o
`OrganizacaoResponse`: só dados da organização, sem a senha e sem a data de nascimento do
responsável (RF-03 / CA-1, RS-22).

```mermaid
sequenceDiagram
    actor U as Visitante
    participant P as CadastroOrganizacaoPage
    participant A as apiClient
    participant SEG as SecurityFilterChain
    participant C as OrganizacaoController
    participant S as OrganizacaoService
    participant SU as UsuarioService
    participant PE as PasswordEncoder
    participant RU as UsuarioRepository
    participant RO as OrganizacaoRepository
    participant DB as MySQL
    U->>P: preenche os dados do responsável e da organização, marca o aceite e envia
    P->>A: post("/api/organizacoes", dados)
    A->>SEG: POST /api/organizacoes
    SEG->>C: cadastrar(request)
    alt DTO inválido, sem aceite, link que não é https, ou com perfil no topo do corpo ou em responsavel (RS-12, RS-16, RS-21, RS-31)
        C-->>A: 400 com campos
    else DTO válido
        C->>S: cadastrar(request)
        S->>SU: criarUsuario(request.responsavel, Perfil.ORGANIZACAO)
        alt responsável com menos de 18 anos (RS-34)
            SU-->>S: CampoInvalidoException("dataNascimento")
            S-->>C: CampoInvalidoException("responsavel.dataNascimento")
            C-->>A: 400 com campos
        else e-mail normalizado já cadastrado
            SU->>RU: existsByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            SU-->>S: ConflitoException
            S-->>C: ConflitoException
            C-->>A: 409
        else sucesso
            SU->>RU: existsByEmail(email)
            RU->>DB: SELECT usuario WHERE email = ?
            SU->>PE: encode(senha)
            PE-->>SU: hash BCrypt
            SU->>RU: saveAndFlush(usuario)
            RU->>DB: INSERT usuario
            SU-->>S: Usuario
            S->>RO: save(organizacao)
            RO->>DB: INSERT organizacao com status PENDENTE
            S-->>C: OrganizacaoResponse
            C-->>A: 201 OrganizacaoResponse
            A-->>P: cadastro recebido
            P-->>U: "Cadastro recebido. Sua organização será analisada antes de poder publicar."
        end
    end
```

| Resposta | Quando | Critério |
|---|---|---|
| 201 | usuário com perfil `ORGANIZACAO` e organização `PENDENTE`; a resposta só tem dados da organização, sem a senha e sem a data de nascimento | RF-03 / CA-1, RS-22 |
| 400 `campos` | campos fora das regras, com o caminho completo: `organizacao.descricao`, `organizacao.uf` | RF-03 / CA-2, RS-16 |
| 400 `campos.organizacao.link` | "O link deve começar com https://." | RF-03 / CA-3, RS-21 |
| 400 `campos.responsavel.aceitePrivacidade` | sem o aceite | RF-03 / CA-5, RS-31 |
| 400 `campos.perfil` | o corpo traz `perfil` no nível de cima; nem usuário nem organização são criados | RF-03 / CA-6, RS-12 |
| 400 `campos.responsavel.perfil` | o corpo traz `perfil` dentro de `responsavel`; nem usuário nem organização são criados | RF-03 / CA-6, RS-12 |
| 400 `campos.responsavel.dataNascimento` | responsável menor de 18 anos; nem usuário nem organização são criados | RF-02 / CA-5, RS-34 |
| 403 | sem o token CSRF | RS-08 |
| 409 | e-mail já cadastrado, também quando a unicidade falha no banco; nenhuma organização é criada | RF-03 / CA-4, RS-23 |

A senha do responsável só é gravada depois de passar pelo `PasswordEncoder` (BCrypt, RS-01).
Nome, e-mail, senha e data de nascimento viajam só no corpo, nunca na URL, e nenhum deles vai
para o log, nem no cadastro recusado (RS-33). Nenhuma resposta de erro traz detalhe interno, e a
violação de unicidade do e-mail vira 409, não 500 (RS-23).

O `UsuarioService.criarUsuario` é o mesmo nos dois cadastros e aponta o campo `dataNascimento`. O
`OrganizacaoService.cadastrar` repassa esse erro com o prefixo `responsavel.`, para que todas as
chaves de `campos` deste endpoint sigam o caminho do corpo enviado.
