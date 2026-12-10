# 09 — Publicação de teste: roteiro executável

Checklist para colocar o Tsugira no ar, por poucos dias, só para a avaliação: frontend no Netlify, API e MySQL no Northflank. Cada passo diz **quem faz**: **usuário** (painel, senhas, caixas de e-mail) ou **Claude** (conferências por `curl` e Playwright, depois que o usuário passar o endereço do site). O porquê de cada decisão não se repete aqui: está no [ADR-037](decisoes/ADR-037-publicacao-netlify-e-northflank.md), no [ADR-043](decisoes/ADR-043-publicacao-de-teste-decisoes-de-seguranca.md), na seção "Implantação" de [`05-arquitetura.md`](05-arquitetura.md#implantação-publicação-de-teste) e nas seções 3 (RS-53, RS-54) e 6 de [`03-seguranca.md`](03-seguranca.md#condições-para-uma-implantação-pública). Os riscos, de onde vêm os itens, estão em [`cenarios/publicacao-de-teste.md`](cenarios/publicacao-de-teste.md).

**Regras para todos os passos:** nenhuma senha, chave nem captura da tela de variáveis entra no repositório, neste documento ou em conversa; os valores são digitados direto no painel. Onde está "a conferir no painel", a interface da plataforma pode ter mudado: confira a documentação dela antes de seguir.

## Antes de começar

- [x] **Usuário.** Segundo fator ligado no GitHub, Netlify, Northflank e Google (RS-29).
- [x] **Usuário.** Três endereços de e-mail diferentes: `ADMIN_EMAIL` (caixa real), `CONTATO_EMAIL` (caixa da equipe, pública na página "Ajuda") e a conta Gmail de envio (`SMTP_USER`), usada só para enviar.
- [x] **Usuário.** Na conta Gmail de envio: verificação em duas etapas e uma **senha de app** (será o `SMTP_PASSWORD`). A conferir no painel do Google.
- [x] **Usuário.** Gerar valores novos, nunca os do `.env` local: `JWT_SECRET` (32 bytes ou mais; comando no [`.env.example`](../.env.example)), `ADMIN_SENHA` (exclusiva do site publicado) e `DEMO_SENHA` (forte, só para o avaliador).
- [x] **Usuário.** O PR da publicação de teste está mesclado na `main` com o CI verde (o Dockerfile e o `netlify.toml` precisam estar nela).

## Como foi feito em 2026-12-05

A ordem real foi Netlify primeiro (o nome do site define o `FRONTEND_ORIGEM` que o backend exige ao iniciar), depois projeto, banco, secret group e serviço no Northflank. Ficou assim:

- **Netlify:** site `tsugira`, endereço `https://tsugira.netlify.app`, branch `main`, única variável de build `CONTATO_EMAIL`.
- **Northflank:** projeto `tsugira`; addon `tsugira-db` (MySQL 8.4.11, só rede privada, TLS ligado, banco `tsugira`, plano Free); secret group `tsugira-api` (valores secretos, escopo Runtime); serviço combinado `tsugira-backend` (Dockerfile `/backend/Dockerfile`, contexto `/backend`, `nf-compute-20`, porta 8080 HTTP pública, prontidão em `/api/categorias` com 120 s de atraso), host `p01--tsugira-backend--8yb7dqcjqjk4.code.run`.
- **Banco sem copiar senha:** o addon foi ligado ao secret group só com `USERNAME` (alias `DB_USER`) e `PASSWORD` (alias `DB_PASSWORD`); nenhum `*_ADMIN`. O `MYSQL_JDBC_URI` do addon não é usado porque leva usuário e senha no endereço (RS-27); o `DB_URL` foi digitado como `jdbc:mysql://<HOST>:<PORT>/tsugira?sslMode=REQUIRED`. `REQUIRED` cifra a conexão sem conferir o certificado (o certificado interno do Northflank não está na imagem); a rede é privada.
- **Permissão do Flyway:** conferida pela primeira subida (as migrações rodaram e `/api/categorias` respondeu 200). `SHOW GRANTS` pelo `northflank forward addon --skipHostnames`: `USAGE ON *.*` e `ALL PRIVILEGES ON tsugira.*`, sem privilégio global (ADR-043, RS-19).
- **E-mail:** a caixa de envio é a mesma do `CONTATO_EMAIL` (RR-29 aceito com essa variação). Se a saída SMTP 587 estiver bloqueada no plano gratuito (não confirmado na documentação), o pedido de nova senha registra o erro após 10 s; nesse caso, apagar `SMTP_HOST` e seguir sem e-mail.
- **`ADMIN_EMAIL`:** uma caixa real, diferente do `CONTATO_EMAIL` e da caixa de envio.

## 1. Northflank: projeto e banco

- [x] **Usuário.** Criar o projeto na região **us-central** (plano Developer Sandbox). A conferir no painel.
- [x] **Usuário.** Criar o addon **MySQL**, escolhendo a versão **8.4** à mão (o padrão do addon pode ser 9.x) e **sem acesso externo** (RS-19). A conferir no painel: o nome da opção de acesso externo.
- [x] **Usuário.** Com a credencial do addon, rodar `SHOW GRANTS FOR CURRENT_USER();` e guardar a saída para o ADR-043 (sem a senha). Se houver privilégio global (por exemplo `ON *.*` além de `USAGE`), criar o usuário `tsugira_app` com as permissões de [`db/criar-banco.sql`](../db/criar-banco.sql), digitando a senha nova uma única vez, e usar esse usuário daí em diante. A conferir no painel: o nome do banco criado pelo addon e como abrir um terminal SQL.

## 2. Northflank: variáveis (secret group)

- [x] **Usuário.** Criar um **secret group** e ligá-lo ao serviço da API. As variáveis valem **só em execução**: nenhuma em `ARG` de build (RS-27, RS-53). Nenhuma captura de tela desta página. A conferir no painel: onde marcar "só execução".
- [x] **Usuário.** `DB_URL` leva só servidor, porta e banco (`jdbc:mysql://servidor:porta/banco`), sem usuário nem senha; a credencial vai em `DB_USER` e `DB_PASSWORD`.
- [x] **Usuário.** Nunca criar `ADMIN_USERNAME` (a variável do addon que o painel oferece): não é lida pelo backend e é o usuário administrador do banco.

Todas as variáveis que o backend lê (código em `application.properties`, `AdminInicializador`, `DemoInicializador`, `MailConfig`, `SmtpEmailSender`, `LinkRedefinicaoService` e `SecurityConfig`; o significado de cada uma está em [`05-arquitetura.md`, Configuração](05-arquitetura.md#configuração)):

| Variável | Valor esperado | Observação |
|---|---|---|
| `DB_URL` | `jdbc:mysql://<servidor>:<porta>/<banco>` | sem credencial no endereço; obrigatória |
| `DB_USER` | `tsugira_app` (ou o usuário do addon, se `SHOW GRANTS` não mostrar privilégio global) | obrigatória |
| `DB_PASSWORD` | senha do usuário acima | segredo; obrigatória |
| `JWT_SECRET` | texto aleatório novo, 32 bytes ou mais | segredo; nunca o do `.env` local |
| `FRONTEND_ORIGEM` | `https://<site>.netlify.app`, **sem barra no fim** | base do link de redefinição e única origem do CORS; com `http://`, barra ou caminho o backend não inicia (RS-41); nunca a URL do Northflank |
| `ADMIN_EMAIL` | caixa real | diferente de `CONTATO_EMAIL`, de `SMTP_USER` e do endereço de `EMAIL_REMETENTE` (UC-33) |
| `ADMIN_SENHA` | senha exclusiva do site publicado | só cria a conta na 1ª subida; **apagar do painel depois** (passo 5) |
| `DEMO_ATIVA` | `true` | decisão do usuário (RR-32); carrega as cinco contas de demonstração |
| `DEMO_SENHA` | senha forte, só para o avaliador | segredo; diferente de `ADMIN_SENHA`; só lida com `DEMO_ATIVA=true` |
| `CONTATO_EMAIL` | caixa da equipe | não é segredo; **o mesmo valor** vai à variável de build do Netlify (passo 7) |
| `SMTP_HOST` | `smtp.gmail.com` | sem ele o backend inicia e não envia e-mail |
| `SMTP_PORT` | `587` | a conferir no painel e na documentação do Google; com a saída bloqueada o envio falha após 10 s (RS-42) |
| `SMTP_USER` | o Gmail dedicado só ao envio | diferente de `ADMIN_EMAIL` |
| `SMTP_PASSWORD` | senha de app do Gmail | segredo; nunca a senha da conta |
| `EMAIL_REMETENTE` | `Tsugira <SMTP_USER>` (com o endereço de `SMTP_USER`) | o endereço dentro de `<>` também não pode ser o do `ADMIN_EMAIL` |

Não definir `SPRING_PROFILES_ACTIVE`: o perfil `dev` escreve os links de redefinição no log e nunca vale na publicação (RS-42, RS-53). O `server.forward-headers-strategy` já está fixo no código.

## 3. Northflank: serviço da API

- [x] **Usuário.** Criar o serviço **combinado** (build + execução) a partir do repositório, com build por Dockerfile. Repositório: o do projeto, branch `main`. **Dockerfile:** `backend/Dockerfile`; **contexto de build:** `/backend`. A conferir no painel: os nomes dos campos.
- [x] **Usuário.** Regras de caminho (path rules) do build: só mudanças em `backend/**` disparam novo build da API. A conferir no painel.
- [x] **Usuário.** Plano **`nf-compute-20`** (0,2 vCPU, 512 MiB). Porta **8080**, HTTP; sem porta pública extra além da que a plataforma exige para o proxy do Netlify. A conferir no painel.
- [x] **Usuário.** Health check (teste de vida e de prontidão) em **`GET /api/categorias`**, porta 8080, com **atraso inicial longo** (sugestão: 120 s; o Flyway e o BCrypt demoram com 0,2 vCPU). A conferir no painel: o nome do campo e o limite.
- [x] **Usuário.** Ligar o secret group (passo 2) ao serviço e subir. Se o painel pedir variável em tempo de build, **não** marcar nenhuma.
- [ ] **Usuário.** Memória: olhar a métrica depois do primeiro deploy e de alguns logins. Passando de **85%**, subir para **`nf-compute-50`**.

## 4. Primeira subida: conferir o log

- [x] **Usuário.** O log mostra o Flyway aplicando as migrações e o Spring iniciando, sem erro de variável (as travas de início dizem o motivo sem mostrar o valor). Falhou no meio de uma migração: veja "Restaurar" abaixo.
- [x] **Usuário.** O log **não contém nenhum e-mail** (RS-33). Se aparecer "Duplicate entry '...'" com e-mail, avise: é o item 18 dos cenários.
- [x] **Usuário.** A saída SMTP não está bloqueada (item 3 dos cenários): confira no passo 9, com um pedido real de nova senha.

## 5. Apagar `ADMIN_SENHA`

- [x] **Usuário.** Com a conta `ADMIN` criada e o login conferido (passo 9), **apagar `ADMIN_SENHA` do painel** e reiniciar o serviço (RS-29). As subidas seguintes mantêm a conta do `ADMIN_EMAIL` como a única `ADMIN` ativa (RS-55). Com `DEMO_ATIVA=true` a carga já foi feita; a `DEMO_SENHA` pode ficar.
- [ ] **Usuário.** Para trocar o `ADMIN_EMAIL` (depois da avaliação): (1) troque a senha da conta atual por "Meus dados", para a entregue aos avaliadores deixar de valer (FV-9); (2) no painel, defina juntos o `ADMIN_EMAIL` novo e uma `ADMIN_SENHA` nova, diferente da `DEMO_SENHA`, porque sem ela o backend não inicia; (3) **reinicie o serviço** logo em seguida: a conta anterior só é desativada na inicialização (RS-55, RR-33 a); (4) confira o login, apague a `ADMIN_SENHA` de novo e reinicie.

## 6. Pegar o endereço da API

- [x] **Usuário.** Copiar o host público do serviço (por exemplo `xxxx.code.run`), sem `https://` nem barra.

## 7. Netlify

- [x] **Claude, por commit.** No `netlify.toml`, trocar o marcador pelo host do passo 6 (feito em 2026-12-05). É uma alteração no repositório: sai por PR, com o CI verde, e **o usuário mescla**. Só depois disso o site funciona.
- [x] **Usuário.** Criar o site ligado ao repositório, branch de produção `main`; o `netlify.toml` já define pasta-base, comando e pasta publicada. A conferir no painel.
- [x] **Usuário.** Variável de build `CONTATO_EMAIL`, com o mesmo valor do backend (é pública e a única variável do Netlify; nenhum segredo vai para lá).
- [x] **Usuário.** Desligar as **prévias de pull request e de branch**: só a `main` publica (RR-31 e). A conferir no painel: "Deploy previews" e "Branch deploys" em "Build & deploy".
- [x] **Usuário.** Trocar o nome do site para um endereço fácil, se quiser, e **avisar o Claude o endereço final**. Esse endereço é o `FRONTEND_ORIGEM` do passo 2: se mudar o nome depois, atualize a variável e reinicie a API.

## 8. Preencher o link

- [x] **Claude.** Com o endereço, substituir o marcador "a preencher depois da publicação" no [`README.md`](../README.md) e em [`08-entrega.md`](08-entrega.md), por PR.

## 9. Conferências depois do deploy (Claude, com o endereço)

Cada item vem do roteiro de 10 passos em [`03-seguranca.md`](03-seguranca.md#roteiro-o-que-só-o-usuário-confere); os valores esperados dos cabeçalhos estão nos RS-25 e RS-54.

- [x] **Claude.** `curl -I https://<site>/` e `curl -I https://<site>/oportunidades/12`: status 200, com `Content-Security-Policy` (com `frame-ancestors 'none'`), `X-Frame-Options`, `X-Content-Type-Options: nosniff` e `Referrer-Policy` (RS-54).
- [x] **Claude.** `curl -I https://<site>/api/categorias`: cabeçalhos do RS-25. Sem `index.html` no corpo (a regra `/api/*` vale antes da `/*`).
- [x] **Claude.** `/api/usuarios/eu` com `Cache-Control: no-store`; no login, o cookie de sessão sai com `HttpOnly`, `Secure`, `SameSite=Strict` e `Path=/api`; duas sessões diferentes recebem cada uma os próprios dados. O cookie `XSRF-TOKEN` sai com `Secure` e `SameSite=Strict`, sem `HttpOnly` (RS-24, revisto em 2026-12-05).
- [x] **Claude.** `/v3/api-docs` e `/swagger-ui/index.html` no endereço da API respondem 401 (ADR-023, revisto em 2026-12-05).
- [x] **Claude.** `POST` direto ao endereço da API, com `Origin` e `X-Forwarded-Host` de outro site, responde 403 (RS-24).
- [ ] **Claude, com Playwright.** Recarregar uma rota profunda (`/oportunidades/12`) não cai na 404 do Netlify; o aviso "Site de demonstração" aparece; o cadastro, o login do cidadão e das organizações de demonstração funcionam (senha pelo usuário).
- [x] **Usuário.** Pedir um **link de nova senha** para uma caixa **Gmail** e outra de **outro provedor**: o e-mail chega (olhar também o spam), o remetente aparece como "Tsugira", e o **endereço do link** começa com o `FRONTEND_ORIGEM` e abre a página de nova senha do próprio site (RS-41, RS-42). O envio para `example.com` é descartado de propósito (ADR-041).
- [x] **Usuário.** Entrar com o `ADMIN_EMAIL` e a `ADMIN_SENHA`; depois apagar `ADMIN_SENHA` (passo 5).
- [ ] **Usuário.** Memória do serviço no painel depois desses acessos (passo 3).
- [x] **Usuário.** Esvaziar a pasta **Enviados** da conta Gmail de envio: os links com token ficam guardados lá (RR-29).

## Emergência

- [ ] **Abuso ou tráfego estranho (RR-30).** **Usuário:** pausar o serviço da API no painel do Northflank (o site mostra o erro de serviço indisponível, e o banco fica intacto). Religar: retomar o serviço e esperar o health check.
- [ ] **Restaurar a demonstração ou o banco (RR-32).** **Usuário:** apagar o **schema** do banco (pelo terminal SQL do addon) e refazer o deploy: o Flyway recria as tabelas, a conta `ADMIN` é criada de novo (por isso `ADMIN_SENHA` precisa estar no painel nesse momento, e sai de novo depois) e a demonstração é recarregada com `DEMO_ATIVA=true`. Vale também para migração que falhou no meio da subida.
- [ ] **Senha vazada.** **Usuário:** trocar a variável no painel e reiniciar; se for `JWT_SECRET`, todas as sessões caem.

## Riscos aceitos

Estes riscos fazem parte da publicação de teste; o texto completo e a data de revisão de cada um está na [seção 6 de `03-seguranca.md`](03-seguranca.md#6-riscos-residuais-aceitos).

- **RR-29** — a caixa Gmail de envio guarda os links de redefinição em "Enviados".
- **RR-30** — sem limite de taxa na borda; a resposta a um abuso é pausar o serviço (decisão com data: até a entrega).
- **RR-31** — dependência de plataformas de terceiros fora do Brasil (Netlify, Northflank, Google); pacotes do sistema da imagem sem varredura própria.
- **RR-32** — demonstração ligada num site público, com `DEMO_SENHA` só para quem avalia.
- **RR-33** — limites da conta `ADMIN` única (a regra roda só na inicialização).

## Ao encerrar a avaliação

- [ ] **Usuário.** Tirar o site do ar (Netlify), apagar o banco, o serviço e o secret group (Northflank), revogar a senha de app e esvaziar "Enviados" (item 10 do roteiro de `03-seguranca.md`).
