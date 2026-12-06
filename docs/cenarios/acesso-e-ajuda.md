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
