# Cenários — ajustes de interface (antes da publicação de teste)

Skill `antecipar-cenarios`, 2026-12-05. Origens: **PM** pré-mortem (`product-analyst`), **AB** casos
de abuso (`security-architect`, no Opus porque a cota do Fable acabou), **PE** percurso por personas
(`ux-reviewer`). Riscos achados por mais de uma técnica viraram um item só.

Escopo pedido pelo usuário: sai "Como funciona" do hero; foco movido por código sem contorno;
menus suspensos "Administração ▾" e "Minha conta ▾" (disclosure); "Buscar oportunidades" sai do
topo só na página inicial.

| # | Técnica (e ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | PM, AB, PE (pessoa idosa no telecentro; quem usa o computador depois; ADMIN) | "Sair" dentro de "Minha conta ▾" | A pessoa não acha o "Sair" e deixa a conta aberta; quem senta depois vê os dados, se inscreve em nome dela ou, na conta do ADMIN, aprova ou desativa contas, e o histórico grava a vítima. O RS-05 (30 min) e o RS-07 limitam; nenhum RS cobre a visibilidade do "Sair". | Alto | Agora. **(a)** manter o escopo, com "Sair" como último item, separado e com o estilo de botão de hoje (padrão do gov.br e do NN/g); ou **(b)** deixar "Sair" visível fora do suspenso a partir de 768 px, o que contraria o escopo. |
| 2 | PM, AB, PE (celular com internet instável) | Tocar em "Sair" no suspenso ou no ☰ | O suspenso fecha e esconde o "Saindo..."; o foco vai ao ☰, que fica oculto a partir de 768 px, e cai no `body`; o aviso de falha pode ficar coberto pelo painel. | Alto | Agora: o suspenso fica aberto com "Saindo..." até a resposta; se falhar, o suspenso fecha, o `Alert` aparece no cabeçalho e recebe o foco; se der certo, nada muda: a página inicial abre e o foco vai ao título dela (RNF-10 / CA-15); RF-04 / CA-5, CA-12 e CA-16 adaptados; Playwright com a rede desligada. |
| 3 | PM, PE (leitor de tela, teclado) | Escolher um item do suspenso | O link some quando o menu fecha e o foco cai no `body`; o leitor de tela não anuncia a página nova. | Alto | Agora: cada item do menu navega com `state.focarTitulo`, que o `Layout` já trata (sem chamada nova à API). |
| 4 | PE, PM (pessoa idosa, celular em 360 px) | ☰ com dois suspensos aninhados | "Sair" e "Minhas inscrições" passam a pedir dois toques num nível escondido dentro do outro. | Alto | Agora: abaixo de 768 px, os grupos aparecem já abertos dentro do ☰, com rótulos de texto ("Administração", "Minha conta") e os itens embaixo, sem botão interno. |
| 5 | PM, PE (teclado) | Esc, clique fora, Tab para fora, dois menus abertos | Um Esc fecha dois níveis; um painel cobre o outro ou o próximo elemento com foco (WCAG 2.4.11). | Médio | Agora: um único estado diz qual menu está aberto (abrir um fecha o outro); Esc fecha e devolve o foco ao botão dele; o painel fecha quando o foco sai do `nav`, sem mover o foco. |
| 6 | PM, AB, PE (teclado, baixa visão) | Foco movido por código sem contorno | Uma regra genérica apagaria o contorno do `Alert`, dos itens de lista depois de Aceitar ou Recusar, do `Modal` e dos controles com foco por código. O navegador não separa foco por código de foco por teclado nesses casos. | Médio | Agora: tirar o contorno só dos títulos (`h1`/`h2` com `tabindex="-1"`, não interativos), também para quem usa teclado, e provar com um teste que `Alert`, item de lista, `Modal` e controles mantêm o contorno. |
| 7 | PM (avaliador) | Requisitos publicados | RF-30 / CA-4 exige "Como funciona" no `main` da página inicial, e RNF-10 / CA-1 descreve o menu antigo: o documento passa a contradizer a tela. | Médio | Agora: RF-30 / CA-4 marcado como removido (decisão e data), um CA novo no RNF-10 com o menu novo, sem renumerar, e os testes atualizados no mesmo PR. |
| 8 | PM, PE (cidadã idosa, organização) | "Minhas inscrições" e "Minhas oportunidades" no suspenso | A tarefa principal passa a pedir dois cliques num menu que a pessoa não percebe que abre, ou que ela espera abrir ao passar o mouse. | Médio | Agora: botão com texto e ▾ visível, alvo de 44 px, abre só no clique; conferir que os avisos que mandam acompanhar em "Minhas inscrições" têm link direto. |
| 9 | PM, PE (leitor de tela, pessoa idosa) | Botões "Menu", "Administração ▾", "Minha conta ▾" | O ▾ é lido como "triângulo preto"; um ☰ sem texto vira botão sem nome; itens do painel abaixo de 44 px. | Médio | Agora: manter o texto "Menu" com o ☰ ao lado; ☰ e ▾ com `aria-hidden`; itens com `min-height: var(--alvo-toque)`. |
| 10 | PE (teclado) | Contraste do foco no painel | O dourado do foco do cabeçalho sobre um painel claro fica perto de 1,5:1 (WCAG 1.4.11). | Médio | Agora: painel no vinho do cabeçalho, ou foco azul se o painel for claro; medir no Playwright. |
| 11 | AB (usuário mal-intencionado) | Itens que dependem do perfil | O perfil vem de `GET /api/usuarios/eu` (RS-06) e as rotas e a API barram (RS-09, RS-10). O risco está na refatoração: guardar o perfil no navegador ou confiar só no menu. | Baixo | Agora: menu só a partir de `usuario.perfil`, rotas com `protegida(...)`, nenhum item executa ação; testes provam que "Administração ▾" não aparece para CIDADAO nem ORGANIZACAO. |
| 12 | PM, PE (todos) | Página atual dentro de um menu fechado | Nada no topo mostra em que área a pessoa está. | Baixo | Agora: destacar só no visual o botão do grupo quando um item dele está ativo; `aria-current` continua só no link. |
| 13 | PM, AB, PE (visitante, celular) | Página inicial sem "Buscar oportunidades" no topo | A navegação muda numa página; se sair também do ☰, o visitante no celular só vê "Entrar" e "Criar conta". | Baixo | Agora: sai do topo e do ☰ só na página inicial, mantendo a ordem dos outros itens (WCAG 3.2.3); conferir em 360 px que o botão do hero aparece sem rolar. |
| 14 | PM (ADMIN com pressa) | "Administração" vira botão | Um clique a mais para chegar à fila de organizações. | Baixo | Aceitar, como já foi decidido; "Organizações" é o primeiro item. |
| 15 | AB (ADMIN descuidado) | Aprovar ou desativar com a sessão aberta | Nenhum RS pede a senha nas decisões do ADMIN. | — | Regra de segurança nova, fora do escopo de apresentação. Recomendação: descartar neste PR (o RS-05 limita a 30 min e o histórico registra); reavaliar na Fase 6 se houver prazo. |

## Decisões do usuário

Resposta de 2026-12-05:

- **Item 1:** opção (a). "Sair" fica em "Minha conta ▾", como último item, separado e com o estilo
  de botão de hoje.
- **Item 13:** sim. Na página inicial, "Buscar oportunidades" sai do topo e também do ☰.
- **Item 15:** adiado. Pedir a senha nas decisões do ADMIN será reavaliado na Fase 6, se houver
  prazo.
- **Itens 2 a 12 e 14:** fazer agora, como recomendado.
- **Pedidos de 2026-12-05, antes do merge do PR #28:** (a) "Buscar oportunidades" no topo e no ☰
  só para visitante e `CIDADAO`; para `ORGANIZACAO` e `ADMIN` some dos dois, e a rota
  `/oportunidades` continua pública; (b) uma só marcação de "onde estou", discreta e sem
  sublinhado: o botão do grupo fechado só em negrito ou cor mais clara, o item atual dentro do menu
  com uma barra vertical dourada à esquerda; (c) dourado no cabeçalho só na identidade (borda
  ondulada, traço do título) e no foco de teclado, nenhum sublinhado dourado na navegação; (d)
  mouse ou foco num item do menu clareia levemente o fundo da linha inteira, com o contorno no foco
  por teclado; (e) "Sair" sem divisória, separado só por espaçamento maior. Registrado em RNF-10 /
  CA-1 (nota) e CA-17.
- **Pedidos 8 a 11 de 2026-12-05, antes do merge do PR #28:** (8) o aviso de sessão expirada na
  tela Entrar continua fixo, mas passa a informativo (Alert `tipo="informativo"`, `role="status"`,
  sem o "!" de erro), no próprio espaço acima do cartão, sem sobrepor nada, com o texto "Sua sessão
  terminou por inatividade. Entre de novo para continuar." e, com rascunho guardado, "... Entre de
  novo para continuar de onde parou." (RF-06 / CA-7 e CA-8; P-11); (9) sem a segunda linha dourada
  animada no topo dos cartões de formulário; (10) o traço ondulado sublinha o título inteiro; (11)
  em "Entrar" e "Criar conta", a página atual é marcada só em negrito. Os itens 9 a 11 são de
  apresentação (sem RF novo).
- **Pedidos 12 a 15 de 2026-12-05, antes do merge do PR #28:** (12) "Buscar oportunidades" sai do
  topo e do ☰ também nas telas de acesso (`/entrar`, `/cadastro`, `/cadastro/organizacao`,
  `/esqueci-minha-senha` e `/nova-senha`), e a marca continua levando à página inicial (RNF-10 /
  CA-17); (13) confirmar que, depois de entrar ou de criar conta e entrar, a pessoa volta à
  oportunidade de onde saiu, e que só caminho interno do site é aceito como destino: conferido no
  Playwright, inclusive com destino externo levando a "/" (RF-02 / CA-8 e RF-16 / CA-12, sem
  mudança de requisito); (14) no login, "Esqueci minha senha" fica logo abaixo do campo "Senha", e o
  espaço de mensagem só existe onde uma mensagem aparece (apresentação; posição anotada em RF-29 /
  CA-1); (15) no topo do cartão de "Criar conta", a navegação "Tipo de conta", com os links "Para
  mim" (`/cadastro`, "Para buscar e se inscrever em oportunidades.") e "Para uma organização"
  (`/cadastro/organizacao`, "Para publicar oportunidades gratuitas."), ícone decorativo e
  `aria-current` na página atual; com dados digitados, trocar passa pela janela "Sair sem salvar?";
  sai "Representa uma organização? Cadastrar uma organização" de baixo do cadastro de cidadão (fica
  só "Já tem conta? Entrar"); o "Criar conta" do cabeçalho leva a "Para mim"; a tela de login
  mantém os links dela. Registrado em RF-01 / CA-10, RF-03 / CA-7 e RNF-10 / CA-18.
- **Pedido 16 de 2026-12-05, antes do merge do PR #28:** o login perde "Representa uma organização?"
  e fica só com "Ainda não tem conta? Criar conta"; as abas do cadastro já oferecem a opção de
  organização (RF-03 / CA-7). Para a Fase 7: no topo, a página atual é indicada só pela cor (WCAG
  1.4.1); avaliar um segundo sinal discreto.
