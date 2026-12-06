# Cenários do acesso com sessão ativa e da Ajuda por perfil

> Pedido do usuário de 2026-12-06, para um PR pequeno **depois** do PR da cidade pelo IBGE
> (itens 4 e 5 acrescentados no mesmo dia, depois do merge do #39).
> Os cenários (skill `antecipar-cenarios`) e as decisões entram aqui quando a etapa começar.

## Pedido

1. **Cabeçalho:** "Buscar oportunidades" sem a lupa, só texto, com estilo de botão discreto e
   consistente com os demais itens do topo, sem parecer campo de digitação. Mantém as regras de
   quando aparece: só visitante e `CIDADAO`, fora da página inicial e da própria busca.
2. **Defeito:** com sessão ativa, chega-se a `/entrar` por Ajuda → "Esqueci minha senha" →
   "Voltar para o login".
   - Com sessão ativa, `/entrar`, `/cadastro`, `/cadastro/organizacao` e `/esqueci-senha`
     redirecionam para a página inicial (ou para o destino de retorno, se houver), inclusive ao
     chegar pelo botão voltar do navegador.
   - `/nova-senha` com token e sessão ativa: aviso de que a pessoa já está conectada, com opção de
     sair para redefinir.
   - Conferir se há outros links na interface levando a essas telas com sessão ativa.
3. **Ajuda adaptada ao perfil:**
   - "Minha conta foi desativada": só visitante.
   - "Cadastrei o e-mail errado": todos.
   - "Minha organização foi rejeitada e eu discordo": visitante e `ORGANIZACAO` (com link direto
     para Minha organização); some para `CIDADAO` e `ADMIN`.
   - "Não recebo o e-mail para criar uma nova senha": só visitante.
   - O e-mail da equipe continua para todos.
   - Novos para quem está logado:
     - todos os logados: "Quero trocar minha senha" (link para Trocar senha em Meus dados);
     - `CIDADAO`: "Quero cancelar uma inscrição" (link para Minhas inscrições) e "Quero excluir
       minha conta" (link para Meus dados);
     - `ORGANIZACAO`: "Não consigo mudar o local ou a data de uma oportunidade" (explica a trava
       com inscrição aceita e o caminho de remover e publicar outra) e "Quero excluir a conta da
       organização" (link para Meus dados, avisando que as oportunidades saem do ar).
   - Textos em linguagem simples, cada um dizendo o que fazer.

4. **P3 do #39:** dica neutra com visual neutro (não o vermelho de erro); vermelho só para erro de
   verdade. Revisar o padrão no projeto todo (hoje `.aviso` e `.erro` do `FormField` têm o mesmo
   estilo).
5. **P4 do #39:** na edição da oportunidade com cidade sinalizada, dizer junto do campo o que fazer
   ("Escolha a cidade na lista para atualizar." ou equivalente).

Testes: redirecionamento, botão voltar e Ajuda por perfil. Teste no navegador em 360 e 1280 px
como visitante, `CIDADAO` e `ORGANIZACAO`.

> Nota: a rota real de pedir o link é `/esqueci-minha-senha` (o pedido escreve `/esqueci-senha`).

## Cenários antecipados (2026-12-06)

Skill `antecipar-cenarios`: pré-mortem (`product-analyst`), casos de abuso (`security-architect`) e
percurso por personas (`ux-reviewer`, pelo Playwright como visitante em 360 e 1280 px e pelo código
nos casos com sessão). Itens achados por mais de uma técnica aparecem uma vez, com todas as origens.

| # | Técnica (e persona ou ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | Personas (b, c); abuso (usuário prejudicado) | `/entrar` quando a sessão vence ou o login acabou de dar certo | `aoVencer` navega para `/entrar` antes de esquecer o usuário, e `entrar()` grava o usuário antes de a `LoginPage` navegar. Nesses instantes o desvio novo veria "sessão ativa", apagaria "Sua sessão terminou..." ou levaria para a página inicial em vez do detalhe de onde a pessoa veio. | alto | Agora: o desvio não age com `state.sessaoExpirada` e usa o mesmo `destinoSeguro(state.destino)` e o mesmo `focarTitulo` do login; testes "sessão vencida mostra o aviso" e "entra pelo detalhe e volta ao detalhe". |
| 2 | Pré-mortem (telecentro); personas (a, b); abuso (golpista, computador compartilhado) | `/nova-senha#token=...` com sessão ativa, "Sair" | O `sair()` leva para `/` e o token, que só existe na memória, se perde: a pessoa volta ao e-mail e pede outro (limite de 3 por hora, RS-38). A conta aberta pode ser de outra pessoa, então "você já está conectado" é falso; mostrar nome ou e-mail dela expõe dado (RS-22, RS-30). Se o token não sair do endereço antes do aviso, a próxima pessoa no computador usa o voltar (RS-41). | alto | Agora: o token sai do endereço no primeiro desenho, como hoje; aviso neutro "Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta.", sem nome nem e-mail, com "Sair" como única ação; o "Sair" encerra a sessão e **fica** na tela com o mesmo token, mostrando o formulário só depois do sucesso; na falha, aviso junto do botão de que a conta continua aberta. Contraria o RF-04 / CA-5 (sair leva à página inicial) só nesta tela. |
| 3 | Pré-mortem (atacante, link antigo); abuso (golpista) | Destino de retorno do desvio | Um segundo ponto que navega para um destino: se ler o endereço ou pular o `destinoSeguro`, vira redirecionamento aberto para site falso; destino `/entrar` ou `/cadastro` vira laço. | alto | Agora: um único componente de desvio para as quatro rotas, lendo só `location.state.destino` pelo `destinoSeguro` (RS-43 estendido a ele), com testes parametrizados (`//exemplo.com`, destino no endereço ignorado, destino que é tela de acesso vira `/`). |
| 4 | Pré-mortem (pessoa idosa); personas (a, b) | Botão voltar até `/entrar`, `/cadastro`, `/cadastro/organizacao`, `/esqueci-minha-senha` | Redirecionar empilhando prende a pessoa no voltar; sem foco no título, o leitor de tela não anuncia a página nova; mensagens de chegada guardadas no `state` reaparecem. | alto | Agora: `replace`, foco no `h1` do destino (critério 15), sem repassar mensagens de outra tela; teste de dois "Voltar" seguidos e Playwright em 360 e 1280 px. |
| 5 | Pré-mortem (produção lenta); personas (a, b, c, d) | Primeira carga de `/entrar` e das outras telas de acesso, e da Ajuda, com sessão | Enquanto a sessão é confirmada (até 20 s), o formulário aparece, a pessoa digita e é levada embora; a Ajuda mostra a lista de visitante e troca pela do perfil diante do leitor de tela. | alto | Agora: as telas de acesso mostram "Carregando..." até a sessão ser conhecida, como a `ProtectedRoute`; a Ajuda mostra o e-mail da equipe e "Carregando..." no lugar da lista. |
| 6 | Pré-mortem (cidadã que representa organização); personas (a, b) | "Cadastrar uma organização" (Como funciona e outros links) logada como `CIDADAO` | A pessoa toca no link e cai na página inicial sem explicação; acha que o site quebrou. | alto | Agora: links para as telas de acesso aparecem só para visitante; onde o link some para quem está logado, uma frase diz o caminho ("Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail."). **Decisão do usuário** (a regra de uma segunda conta por pessoa não está escrita). |
| 7 | Pré-mortem (organização); personas (a, b) | P4: cidade sinalizada na edição com local travado por inscrição aceita | "Escolha a cidade na lista para atualizar." num campo desativado manda fazer o impossível. | médio | Agora: a frase do P4 só sem a trava, como dica neutra e sem `aria-invalid` (mantém RF-13 / CA-8 e CA-9); com a trava, a dica diz o caminho de remover e publicar outra, com o mesmo texto da Ajuda. |
| 8 | Pré-mortem; personas (b); abuso (usuário prejudicado) | P3: `.aviso` do `FormField` neutro no projeto todo | O mesmo `aviso` leva alertas que protegem (caractere fora da regra da senha, RS-02; senhas diferentes; falha ao carregar cidades). Neutralizar tudo faz ignorar o que barra o envio; diferença só pela cor fere a NBR 17225 (WCAG 1.4.1). | médio | Agora: classificar uso por uso. Neutro, sem o ícone de alerta e sem `aria-invalid`: dado antigo e informação (cidade sinalizada, selo que sai ao mudar o CNPJ). Vermelho: o que barra o envio ou falhou (senha, confirmação, falha ao carregar). Lista no PR e teste por tipo. |
| 9 | Personas (a, b) | Ajuda com sessão: abertura e e-mail da equipe | A abertura "escreva para a equipe" contradiz os itens novos que a pessoa resolve sozinha; o e-mail fica longe do caso que manda escrever; em 360 px o endereço quebra no meio. | médio | Agora: dois grupos, "Você resolve aqui" (com link) e "Escreva para a equipe" (com o e-mail logo abaixo), e quebra do e-mail só depois de "@" ou ".". |
| 10 | Pré-mortem (telecentro); abuso (golpista que sabe a senha) | Ajuda com sessão: trocar senha, excluir conta | Os itens de logado pedem a senha atual (RS-32). Quem não lembra, ou está na conta de outra pessoa, não acha o caminho de "Esqueci minha senha", que derruba as sessões (RS-40), porque ele some com sessão. | médio | Agora: uma frase em "Quero trocar minha senha": "Se não lembra a senha atual, ou esta conta não é sua, saia e use 'Esqueci minha senha' na tela de entrar." |
| 11 | Pré-mortem; abuso (organização falsa) | Ajuda da `ORGANIZACAO`: trava de local e data, excluir a conta | Texto que omite a consequência para os cidadãos (quem tem inscrição aceita perde a vaga) ou ensina o outro contorno (recusar os aceitos, editar e aceitar de novo, RS-48). | médio | Agora: usar a redação da mensagem do RS-48, com a consequência para os aceitos e sem citar a recusa; em "excluir a conta", dizer que as oportunidades saem do ar e as inscrições também (RF de origem conferido). |
| 12 | Pré-mortem; personas (d); abuso (ADMIN) | Ajuda do `ADMIN` | "Cadastrei o e-mail errado" manda o ADMIN escrever para a caixa que ele mesmo lê; nada sobre os pedidos que ele recebe. | baixo | Agora: para o `ADMIN`, só "Quero trocar minha senha" e o e-mail da equipe (contraria em parte "Cadastrei o e-mail errado: todos"). Ajuda própria do ADMIN: depois da entrega. **Decisão do usuário.** |
| 13 | Pré-mortem (sessão vencida); abuso (duas abas) | Desvio confiando no usuário em memória | Cookie vencido ou saída em outra aba: o desvio manda para a página inicial em vez do login. A primeira ação protegida já dá 401 e leva ao login com o aviso, e o menu oferece "Sair". | baixo | Não fazer agora (conferir a sessão no servidor seria chamada nova): registrar como risco residual em `docs/03-seguranca.md`. |
| 14 | Pré-mortem (360 px); personas (a) | "Buscar oportunidades" sem lupa | Sem ícone, pode parecer texto solto ou não tocável. | baixo | Agora: `Link` com a forma de botão discreto dos outros itens do topo, borda visível, alvo de 44 px (NBR 17060; WCAG 2.5.8) e o mesmo foco. |

## Decisões do usuário (2026-12-06)

Todos os itens como recomendado: 1 a 12 agora (o 2 contraria o RF-04 / CA-5 só na `/nova-senha`; o 6
com a frase "Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail."; o 12
com o ADMIN vendo só "Quero trocar minha senha" e o e-mail da equipe); o 13 vira risco residual em
`docs/03-seguranca.md`, sem código; o 14 agora.
