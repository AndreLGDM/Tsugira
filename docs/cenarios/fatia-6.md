# Cenários antecipados — fatia 6 (usuários e indicadores)

Skill `antecipar-cenarios`, 2026-12-04. Técnicas: pré-mortem (`product-analyst`), casos de abuso
(`security-architect`) e percurso por personas (`ux-reviewer`, pelo requisito e pelos diagramas,
porque as telas ainda não existem). Riscos repetidos entre técnicas viraram um item só. Os riscos
do CNPJ estão em [`cnpj.md`](cnpj.md); aqui só o que faltava lá.

| # | Técnica (ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | Pré-mortem (ADMIN, cidadã); abuso (golpista) | Regra "só PENDENTE é decidida" | Como foi escrita, a regra acaba com a rejeição de organização APROVADA (RF-08 / CA-9), o único jeito de tirar um golpe do ar de uma vez. Desativar o usuário não tira as oportunidades | Alto | Aprovar só PENDENTE; rejeitar PENDENTE ou APROVADA (janela do CA-9, motivo, RS-15); REJEITADA sem ação (409). Agora. **Muda a letra da decisão de 04/12** |
| 2 | Personas (d); pré-mortem; abuso (ADMIN descuidado) | Desativar e reativar usuário (UC-32) | Sem motivo e sem registro de quem, quando e por quê (critério 6, RR-10). Janela só com o nome: homônimas. Botão sem objeto (critério 13) | Alto | Na V4, histórico só de inserção (alvo, ação, autor, data, motivo de 10 a 500 obrigatório ao desativar), na mesma transação; janela com nome, e-mail e perfil, foco no motivo, botão "Desativar conta"; RS novo com teste. Agora |
| 3 | Personas (d); pré-mortem; abuso | Desativar conta de ORGANIZACAO | O ADMIN acha que tirou o golpe do ar, mas as oportunidades continuam publicadas | Alto | Na janela: "As oportunidades desta organização continuam publicadas. Para tirá-las do ar, rejeite a organização." Depende do item 1. Agora |
| 4 | Personas (a); pré-mortem | Janela de excluir conta (RF-27 / CA-1) | Texto igual para os dois perfis, sem consequências: a cidadã perde vaga aceita, o responsável tira a organização do ar sem saber | Alto | Texto por perfil (cidadã: inscrições canceladas, inclusive as aceitas; organização: a organização e as oportunidades saem do Tsugira), título no padrão do critério 13, botão "Excluir minha conta". Contagens na Fase 6. Agora |
| 5 | Personas (a), (b) | Excluir conta: senha e erros | A senha é digitada fora da janela; 400 e 429 sem lugar definido | Alto | Campo "Senha atual" dentro da janela, com o foco; 400 e 429 junto do campo, sem fechar ("Muitas tentativas. Aguarde 15 minutos e tente de novo."). Agora |
| 6 | Personas (c); pré-mortem | Trocar senha, redefinir, excluir conta com a resposta perdida | O servidor grava e a resposta se perde: "link não vale mais" com a senha já trocada; erro com a conta já apagada | Alto | Padrão `semConfirmacao` da fatia 5: "Não sabemos se a senha foi alterada. Tente entrar com a nova senha. Se não der certo, peça um novo link." Agora |
| 7 | Abuso (golpista apaga o rastro) | Excluir conta de ORGANIZACAO (UC-08) | `marcarRemovidasPorOrganizacaoId` remove sem registro REMOVIDA (contradiz o RS-50) e passa por cima do `@Version`: uma edição simultânea devolve a oportunidade à busca | Alto | Remover uma a uma, com `@Version` e registro REMOVIDA de perfil ORGANIZACAO, na transação da exclusão; UC-08 e RS-50 antes. Agora |
| 8 | Pré-mortem (avaliador); abuso | Dados de demonstração × excluir conta (UC-34) | "Já carregado" só olha o e-mail do cidadão de demonstração: excluído ele, o próximo início tenta recarregar, bate nos e-mails que ficaram e o backend não sobe | Alto | Considerar carregado se qualquer e-mail de demonstração existir, e nunca impedir o início por dado já existente; teste de inicialização. Agora |
| 9 | Pré-mortem; abuso (atacante externo) | Limites por IP do RS-38 atrás do proxy do Netlify | Todo pedido chega com o mesmo IP: uma pessoa para "Esqueci minha senha" do site inteiro | Alto (só publicado) | ADR antes de publicar: IP do cliente só do proxy de confiança (conferido na documentação) ou limite global registrado no RR-17. Fase 8, antes de 08/12 |
| 10 | Pré-mortem; abuso | Publicação com demonstração (PL-13) | Demonstração e SMTP não convivem: o avaliador pede link e nada chega; contas de demonstração compartilhadas podem ser trancadas ou usadas para ler inscritos reais | Alto | Publicar com demonstração e sem SMTP; `08-entrega.md` mostra o RF-29 local (link no console) e entrega as senhas fora do README. Fase 8 |
| 11 | Pré-mortem (projeto) | Escopo contra 07/12 | 9 UCs, REJEITADA, IN-5 e CNPJ não fecham até 07/12 | Alto | Ordem: IN-5, REJEITADA, UC-31/32, 06/07/08, 36/37, 38, 34; CNPJ só no corte mínimo do ADR-039, antes do UC-12; se em 06/12 faltar, CNPJ vai para depois da fatia 6. **Muda o encaixe do ADR-039** |
| 12 | Pré-mortem; abuso | IN-5 (RS-29) | Comparação literal deixa passar `Equipe@x` e ` equipe@x`; o backend hoje nem lê `CONTATO_EMAIL` (é do build do frontend), então na publicação a trava pode não conferir nada | Médio | Comparar depois da normalização do RS-16; mensagem do log diz qual variável trocar, sem os e-mails; roteiro de publicação: o mesmo `CONTATO_EMAIL` nos dois painéis. Pergunta: fora do `dev`, falta de `CONTATO_EMAIL` no backend impede o início? |
| 13 | Pré-mortem; personas (d) | Decidir organização com a lista desatualizada (409) e REJEITADA sem botões | Erro genérico longe da linha; item sem botões parece tela quebrada | Médio | 409 junto da linha: "Esta organização já foi analisada. A lista foi atualizada." e recarrega; na REJEITADA: "Ela volta para análise se a organização corrigir os dados." Agora |
| 14 | Pré-mortem (ADMIN) | Reanálise de organização já rejeitada | O motivo some ao voltar a PENDENTE; o ADMIN aprova sem ver a rejeição anterior | Médio | Na PENDENTE já rejeitada, "Rejeitada antes em dd/mm/aaaa. Motivo: ...", da leitura do histórico. Agora |
| 15 | Pré-mortem; abuso | Selo de CNPJ × "aprovar só PENDENTE" e nova análise | Aprovadas nunca ganham selo; selo guardado à parte sobrevive à troca do número | Médio | Selo calculado no servidor: última decisão APROVADA, com conferência marcada e cópia do CNPJ igual ao gravado; só aprovações novas dão selo. Agora (no contrato do CNPJ) |
| 16 | Pré-mortem; abuso; personas (a) | Página "Como funciona" | Primeiro e-mail do Tsugira abre porta a e-mail falso; "análise da equipe" lida como garantia; sem caminho até o ADMIN; passos sem link | Médio | Em "Cuidados": "O Tsugira só envia e-mail quando você pede um link de nova senha e nunca pede senha, pagamento ou foto de documento. A análise da equipe não garante a oportunidade; avise a equipe pela página Ajuda." Um link por seção. Agora |
| 17 | Personas (a), (b) | Esqueci minha senha depois do 202 | Campo some, foco no `body`, leitor de tela calado; sem conferir o e-mail digitado | Médio | Foco na mensagem, que repete o e-mail digitado (não revela se a conta existe, RS-36). Agora |
| 18 | Personas (a) | Nova senha com link vencido | Só no envio a pessoa lê "Este link não vale mais", com os campos ainda na tela | Médio | No 400, trocar campos por `Alert` com o link "Esqueci minha senha", com o foco. Agora |
| 19 | Personas (b), (d) | Resultado de desativar ou reativar | Sem anúncio perto do item; foco perdido; o ADMIN só descobre pela resposta 409 que não pode desativar a si | Médio | "Conta de 'Maria Souza' desativada." junto do item (`role="status"`), foco de volta ao botão; na própria linha, "Esta é a sua conta." no lugar do botão. Agora |
| 20 | Personas (a) | Meus dados: três formulários numa página | Mensagem longe do botão ou no formulário errado; exclusão perto de "Salvar" | Médio | Cada mensagem junto do próprio botão (`Toast` para sucesso), senhas limpas; exclusão separada no fim com título "Excluir conta". Agora |
| 21 | Personas (a) | "Sua conta foi excluída." | Lugar e tipo do aviso indefinidos | Médio | `Toast` no mesmo lugar e tempo de "Você saiu da sua conta." Agora |
| 22 | Personas (b), (c); pré-mortem | Indicadores (UC-12) | Sem carregando e erro; gráfico sem tabela; nomes internos (`PESSOAS_50_MAIS`); fileira de zeros | Médio | Estados como os da busca; tabelas com legenda e os rótulos do filtro da busca; zeros agrupados numa linha. Agora, se o UC-12 entrar |
| 23 | Abuso (falha em silêncio) | Trabalho assíncrono da redefinição (UC-36) | Erro fora do envio cai no tratador padrão do `@Async` (pode logar o e-mail); descarte e 429 sem sinal | Médio | Capturar tudo no método assíncrono e logar só id e tipo do erro, com teste; descarte e 429 escrevem uma linha sem e-mail nem IP. Agora |
| 24 | Abuso (senha vazada) | Troca de senha e exclusão sem aviso à dona | Quem tem a senha troca ou exclui a conta e a dona não fica sabendo | Médio | Estender o RR-16 à troca e à exclusão agora; e-mail de aviso depois da entrega |
| 25 | Abuso (golpista) | Excluir conta e cadastrar de novo | A organização rejeitada volta limpa com outro nome | Médio | Risco residual novo (guardar o e-mail contraria o RS-32); o filtro "Conta excluída" mostra a data da saída (do item 7). Agora (RR) |
| 26 | Abuso (LGPD) | Dados das oportunidades depois da exclusão | Descrição e local podem ter dado de terceiro e ficam no banco; o RR-25 (g) mandava decidir na fatia 6 | Médio | Manter (prova depois do golpe, ADR-036; nunca em resposta pública, RS-14) e fechar o RR-25 (g) como aceito. Agora, sem código |
| 27 | Personas (d) | Lista de usuários sem busca | O ADMIN folheia páginas para achar uma conta denunciada | Médio | Busca por nome ou e-mail. Depois (ou Fase 6 se sobrar prazo) |
| 28 | Abuso (golpista rejeitado) | "Salvar e pedir nova análise" sem mudar nada | Ocupa a fila até o ADMIN aprovar por cansaço | Baixo | 400 "Altere os dados antes de pedir nova análise." quando nada mudou. Fase 6 |
| 29 | Personas (a) | E-mail somente leitura em Meus dados | A pessoa não consegue corrigir um e-mail errado | Baixo | Dica: "O e-mail não pode ser trocado. Se estiver errado, veja a página Ajuda." Agora |

## Decisões do usuário

2026-12-04: "ok nas recomendações", com estes ajustes.

- **#1:** aprovado. Aprovar só PENDENTE; rejeitar PENDENTE ou APROVADA; REJEITADA sem ação (409).
  Ao rejeitar uma APROVADA, as oportunidades dela saem da busca na hora (sem apagar) e só voltam se
  ela for aprovada de novo depois de nova análise.
- **#11:** ordem aprovada, inclusive tirar o CNPJ da fatia se em 06/12 ainda faltar.
- **#12 (IN-5):** fora do perfil `dev`, a falta de `CONTATO_EMAIL` no backend impede o início.
- **CNPJ (`cnpj.md`):** (a) selo verde "CNPJ verificado" com o complemento "conferido na Receita
  em dd/mm/aaaa" (ícone + texto); (b) a (e) e #15 conforme a recomendação.
- **#9:** sem limite por IP em "Esqueci minha senha" (telecentros compartilham IP); limite por
  e-mail, com a mesma resposta exista ou não a conta. Registrado em ADR.
- **#10:** na Fase 8, tentar primeiro envio real pelo SMTP do Gmail do `CONTATO_EMAIL` com senha
  de app (conferir se o Northflank libera a porta 587); se não liberar, segue a recomendação.
- **Demais itens:** como recomendado (#2 a #8 e #13 a #26 e #29 agora; #27 e #28 depois).
