# Cenários da publicação de teste (Fase 8 adiantada, ADR-037)

Riscos levantados em 2026-12-05 pelas três técnicas da skill `antecipar-cenarios`: pré-mortem
(`product-analyst`), casos de abuso (`security-architect`) e percurso por personas (`ux-reviewer`).
Não há tela nova: o risco é o que muda com a hospedagem. Itens achados por mais de uma técnica
aparecem uma vez só, com todas as origens. As decisões do usuário entram na coluna final depois da resposta.

| # | Origem | Ação | Risco: o que acontece | Impacto | Recomendação | Decisão |
|---|---|---|---|---|---|---|
| 1 | Pré-mortem, personas (avaliador, idosa) | Recarregar `/oportunidades/12` ou abrir o link do e-mail | Sem o retorno da página única no `netlify.toml`, aparece a 404 do Netlify, em inglês. Com `/*` antes de `/api/*`, a API responde `index.html` e o `JSON.parse` do `apiClient` estoura sem mensagem. | Alto | Agora: `/api/*` primeiro, depois `/* /index.html 200`; `JSON.parse` do 2xx protegido; teste lendo o `netlify.toml`. | |
| 2 | Pré-mortem, abuso A6, personas | Preencher `FRONTEND_ORIGEM` | É a base do link de redefinição e a única origem do CORS. Barra no fim, `http://` ou a URL do Northflank quebram o link e todo POST (403). Um erro de digitação manda o token para um `*.netlify.app` de outra pessoa. | Alto | Agora: trava de início fora do `dev` (`https://`, sem caminho nem barra final; RS-41) e envio real de um link antes de divulgar. | |
| 3 | Pré-mortem | Envio pelo SMTP | Sem prazo no JavaMail, uma porta 587 bloqueada prende as threads do `@Async`; a tela já disse "enviamos" e ninguém recebe. | Alto | Agora: 10 s de prazo de conexão, leitura e escrita; conferir a saída SMTP no Northflank. | |
| 4 | Pré-mortem | Subir com 512 MiB | `MaxRAMPercentage=75` deixa pouco para metaspace e threads; o contêiner seria encerrado e reiniciaria em laço. | Alto | Agora: `MaxRAMPercentage=60`, Hikari com 5 conexões e Tomcat com menos threads; medir no 1º deploy e subir para `nf-compute-50` se passar de 85%. | |
| 5 | Pré-mortem, abuso A1 | Demonstração ligada no site público | Cinco contas de e-mail fixo no código e uma senha só: com a senha divulgada, qualquer um entra como organização aprovada, publica golpe com selo ou exclui a conta, e a carga não se refaz sozinha. A seção 6 de `03-seguranca.md` pede a demonstração desligada em publicação pública. | Alto | Decisão: `DEMO_SENHA` forte, só para o avaliador e fora do repositório (recomendado); trava `DEMO_SENHA` ≠ `ADMIN_SENHA`; restauração escrita. | |
| 6 | Pré-mortem, abuso A13 | Pessoa real no site de teste | As oportunidades fictícias têm endereços reais ("Rua da Aurora, 100") e nada diz que são de teste; os dados vão para os EUA (Northflank) e o e-mail sai pelo Google, sem aviso (LGPD, art. 33). | Alto | Decisão: aviso fixo "Site de demonstração: as oportunidades são fictícias" e uma frase no aviso de privacidade (RS-31), ou link só para o avaliador. | |
| 7 | Pré-mortem | Avaliador e o CRUD de categorias | Só o ADMIN opera o CRUD de categorias; sem acesso, o avaliador vê 2 dos 3 CRUDs do edital. | Alto | Decisão: credencial de ADMIN pelo formulário de entrega (fora do repositório), ou vídeo e capturas. | |
| 8 | Abuso A2, pré-mortem | Caixa Gmail que envia | O Gmail guarda os links (com token) em "Enviados"; quem lê a caixa toma qualquer conta, inclusive a do ADMIN. Usar o `CONTATO_EMAIL` desfaz a separação do IN-5. Sem nome de exibição, o e-mail parece golpe. | Alto | Decisão: Gmail só para envio, com segundo fator; `EMAIL_REMETENTE` = `Tsugira <SMTP_USER>`; trava ≠ `ADMIN_EMAIL`. Contraria o "Gmail do `CONTATO_EMAIL`" do `ESTADO.md`. | |
| 9 | Abuso A4 | Muitas chamadas à API | BCrypt de custo 12 em 0,2 vCPU sem limite geral (RR-3): poucas requisições por segundo param o site. | Alto | Decisão: aceitar como risco residual datado da publicação de teste, com "pausar o serviço" no roteiro. | |
| 10 | Abuso A3 | Segredos no painel | `JWT_SECRET` local reaproveitado deixa forjar o ADMIN; credencial dentro do `DB_URL`; segredo em `ARG` de build; captura da tela de variáveis. | Alto | Agora, no roteiro: segredos novos, `DB_URL` sem credencial, segredos só em execução, nenhuma captura, segundo fator nas contas. | |
| 11 | Personas (internet instável) | Recarregar página protegida com a API lenta | Qualquer falha de `buscarEu` vira visitante: a pessoa logada cai no login e acha que a conta sumiu. | Alto | Fase 6: só 401 é visitante; 0 e 5xx mostram `ErroAoCarregar` (muda o UC-05, pede diagrama). | |
| 12 | Personas, pré-mortem | 502, 503 ou 504 do proxy | A tela diz "Ocorreu um erro inesperado. Tente de novo mais tarde.", vago. | Médio | Agora: texto próprio "O serviço não respondeu. Aguarde um minuto e tente de novo." | |
| 13 | Abuso A7 | HTML servido pelo Netlify | Os cabeçalhos do Spring não chegam ao HTML: sem CSP, sem bloqueio de quadro, sem `nosniff`. | Médio | Agora: `[[headers]]` no `netlify.toml` (CSP, `frame-ancestors 'none'`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`) e teste lendo o arquivo (RS-54). | |
| 14 | Abuso A8, pré-mortem | `X-Forwarded-*` forjados | Sem estratégia fixa, a plataforma pode ligar os cabeçalhos encaminhados e mudar o CORS. | Médio | Agora: `server.forward-headers-strategy=none` e teste de 403 com `X-Forwarded-Host` forjado (RS-24). O pré-mortem sugeria `native` pelo `Secure` do `XSRF-TOKEN`; vale a segurança (RR-15). | |
| 15 | Abuso A11 | Dockerfile e CI | `COPY` levando `target/` e `.env`, processo como `root`, imagem sem versão. | Médio | Agora: dois estágios, JRE 21 com versão fixa, usuário não-root, `.dockerignore`; no CI, build sem push que falha com `root` ou `.env` na imagem (RS-53). | |
| 16 | Abuso A10 | Usuário do addon MySQL | O usuário do addon pode ter privilégio global; quem tem o painel altera os históricos. | Médio | Agora, no roteiro: `SHOW GRANTS FOR CURRENT_USER()` no ADR; se houver privilégio global, criar `tsugira_app` (o usuário digita a credencial uma vez); addon sem acesso externo (RS-19). | |
| 17 | Abuso A5 | Errar a senha 5 vezes | Qualquer um trava as contas conhecidas e nada fica registrado. | Médio | Agora: linha fixa de log no bloqueio, sem e-mail (RS-04). | |
| 18 | Abuso A12 | Logs no Northflank | O Hibernate pode escrever "Duplicate entry '<e-mail>'" na corrida de cadastro. | Médio | Agora: teste com log capturado e, se confirmar, silenciar esse registrador (RS-33). | |
| 19 | Abuso A9 | Prévias de PR no Netlify | Uma prévia roda o frontend do PR com proxy para a API real: página de login falsa num endereço do projeto. | Médio | Agora, no painel: só a `main` publica; endereço oficial no README. | |
| 20 | Pré-mortem, personas | Primeira subida e login lentos | Flyway e BCrypt em 0,2 vCPU passam do prazo do health check; a tela culpa a internet da pessoa. | Médio | Agora: health check em `GET /api/categorias` com atraso inicial longo; abrir o site depois de cada deploy; sem Actuator. | |
| 21 | Pré-mortem | Flyway e versão do MySQL | O addon vem com 9.x; uma migração que falha no meio trava a subida. | Médio | Agora, no roteiro: escolher 8.4 à mão e escrever a recuperação (apagar o schema e refazer o deploy). | |
| 22 | Pré-mortem | `ADMIN_SENHA` | Só vale na 1ª subida; trocá-la depois não muda nada. | Médio | Agora, no roteiro: apagar a variável depois de criada a conta; `ADMIN_EMAIL` real. | |
| 23 | Personas (avaliador) | Abrir o link sem saber com que conta entrar | Nem o README nem o `08-entrega.md` têm o link e as contas. | Médio | Agora: README e `08-entrega.md` com o link e o roteiro; senhas por canal privado. | |
| 24 | Personas (internet instável) | Cadastro que grava mas não responde a tempo | Na nova tentativa vem "e-mail já cadastrado", sem explicação. | Médio | Fase 6: com 0 ou 5xx, "Não foi possível confirmar se a conta foi criada. Tente entrar antes de cadastrar de novo." | |
| 25 | Personas (leitor de tela) | Carga inicial da sessão | "Carregando..." do `ProtectedRoute` sem `role="status"`. | Médio | Fase 6. | |
| 26 | Personas (idosa no telecentro) | Fechar o navegador sem sair | O cookie dura 30 min mesmo com o navegador fechado. | Médio | Fase 6, com o `security-architect`: cookie de sessão sem `maxAge`. | |
| 27 | Pré-mortem | Logs em UTC | Os logs ficam 3 h à frente; as datas da aplicação estão certas (`Clock` em `America/Sao_Paulo`). | Baixo | Agora: `-Duser.timezone=America/Sao_Paulo` no Dockerfile. | |
| 28 | Abuso A14, A15 | Cookie e Swagger | Conferidos: cookie `HttpOnly`, `Secure`, `SameSite=Strict`; Swagger desligado fora do `dev`. | Baixo | Manter; `curl -I` no roteiro. | |

**Fora dos cenários, no mesmo PR (pedido do usuário, 2026-12-05):** "Moradores de periferia" passa a
"Pessoas moradoras de periferia"; o zero da Atkinson Hyperlegible perde o corte (a fonte não tem o
recurso OpenType `zero`; o glifo foi trocado por `scripts/fontes/zero-sem-corte.py`).

## Decisões do usuário (2026-12-05)

- Plano aprovado: os itens marcados "Agora" entram nesta etapa; os de "Fase 6" ficam para ela.
- 5, 6, 8 e 9: aprovados como recomendado.
- 7: aprovado, com `ADMIN_EMAIL` dedicado ao projeto (não o e-mail pessoal) e `ADMIN_SENHA` exclusiva
  do site publicado; a credencial vai só pelo formulário de entrega.
- Fonte: trocar o nome da família só se a OFL da Atkinson declarar nome reservado. Conferido: não
  declara (a linha de copyright não lista nenhum), então o nome continua e a licença fica como está.
- Pedidos novos no mesmo PR:
  - **RS-55, obrigatório antes de publicar:** ao iniciar, só a conta do `ADMIN_EMAIL` atual é ADMIN
    ativa; toda outra conta ADMIN é desativada com registro (autor: sistema, motivo "ADMIN_EMAIL
    alterado"). O `gate.admin@exemplo.com` veio de um teste no navegador do `/gate` (3 e 4/12) que
    subiu o backend com o `ADMIN_EMAIL` trocado; os testes automáticos só usam o `tsugira_test`.
  - **Lista de usuários do ADMIN:** filtros por situação (padrão: ativas) e por perfil, busca por
    nome ou e-mail (pendência do #27) e paginação. O ADMIN não exclui contas: a exclusão é da
    própria pessoa (LGPD), e desativar preserva o histórico.
  - Sai o subtítulo "Usuários", que repete o título da página.
