# Cenários da Fase 6 — Integração

> Skill `antecipar-cenarios`, 2026-12-06. Pré-mortem (`product-analyst`, PM), casos de abuso
> (`security-architect`, AB) e percurso por personas (`ux-reviewer`, PE, Playwright em 360 e
> 1280 px como visitante e `CIDADAO`; telas do ADMIN e `/nova-senha` pelo código).
> Escopo: F6-1 a F6-6 (pedidos do usuário de 2026-12-06), S5 (colar data) e resumo de erros no topo.

## Riscos

| # | Técnica (e persona ou ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | PM, AB (ADMIN descuidado), PE (d) | F6-1, lista do ADMIN | O mesmo componente mostra "Rejeitada em… Motivo:" (REJEITADA) e "Rejeitada antes em… Motivo:" (PENDENTE em nova análise). Tirar dos dois faz o ADMIN aprovar, sem conferir, quem foi rejeitada por golpe e voltou. | Alto | Agora: F6-1 só na REJEITADA (só o status "Rejeitada"; data, motivo e a frase "Ela volta para análise…" só em "Ver histórico"); a PENDENTE mantém "Rejeitada antes em… Motivo:". Revisar RF-08 / CA-25 e CA-27 (a lista do ADMIN é do RF-08) e RS-15 no commit do contrato. |
| 2 | PM, AB (usuário por engano, menor), PE (a)(d) | S5, colar data (nascimento e data/hora da oportunidade) | Hoje colar `2000-05-10` deixa Dia "20" em silêncio e avança o foco; `10/05/00` vira só "10". Adivinhar formato (mês/dia, ano de 2 algarismos, `Date.parse`) grava data errada; no nascimento, pode aprovar menor de 18 e a data não muda depois (RS-34). | Alto | Agora: aceitar só formatos inteiros e sem ambiguidade, por expressão regular (`dd/mm/aaaa`, `ddmmaaaa`, `aaaa-mm-dd`; na oportunidade também `dd/mm/aaaa hh:mm`), sempre dia antes do mês, nunca ano de 2 algarismos. Texto colado com outros caracteres que não fecha data não preenche nada e mostra junto do grupo "Não entendemos a data colada. Digite o dia, o mês e o ano." |
| 3 | PM, AB (golpista), PE (b) | F6-6, campo de usuário oculto na `/nova-senha` | A tela só conhece o token. Toda origem para o e-mail piora a segurança: API devolvendo o e-mail entrega a quem achou o link o identificador da conta (RS-39, RS-09); e-mail no link fere o RS-41 e deixa o golpista montar link com o e-mail da vítima; `sessionStorage` não chega a outra aba (RS-07). Campo vazio não ajuda o gerenciador. | Alto | Descartar a F6-6 (**contraria o pedido do usuário**). Os campos já têm `autocomplete="new-password"` e colar é permitido (WCAG 3.3.8 atendida); o gerenciador grava o par em `/entrar`. Registrar o motivo em `03-seguranca.md`. |
| 4 | PM, AB (golpista; atacante externo), PE (a)(d) | F6-4, dicas de Meus dados e casos da Ajuda | "Escreva para a equipe" sobre e-mail ou data errados promete troca que não existe pela interface: atender seria mexer no banco à mão, sem registro, e o golpista toma a conta ("o cadastrado é o da vítima"). Para o ADMIN, mandar à Ajuda é circular; explicar a troca do e-mail do ADMIN publica o procedimento. O link cai no topo de uma página longa. | Alto | Agora: um caso na Ajuda para e-mail e data de nascimento errados: "Não pode ser trocado. Exclua a conta em Meus dados e cadastre-se de novo com o dado certo." (organização aprovada passa por nova análise); quem não consegue entrar cria outra conta. Dicas apontam direto para o caso (âncora, foco no título dele). ADMIN: dica própria, sem link: "O e-mail do administrador é definido na instalação e não pode ser trocado aqui." Registrar em `03-seguranca.md` que a equipe nunca troca e-mail nem data à mão. **Muda o texto do "Cadastrei o e-mail errado" aprovado no #40.** |
| 5 | PM, AB, PE (a)(b) | Resumo de erros no topo dos formulários | Hoje o envio salta até o primeiro campo (no cadastro em 360 px, 2100 px acima do botão) e a pessoa vê 1 de 6 erros. Resumo que repete a mensagem do campo fere o critério 2; resumo no login quebra a resposta única (RS-03, RS-36); repetir o valor digitado expõe dado em telecentro. | Alto | Agora: só no envio e só com 2 ou mais erros de campo (com 1, foco no campo, como hoje); no `Alert` do próprio formulário; recebe o foco no lugar do primeiro campo; "Corrija 3 campos para continuar." e links só com o nome do campo (a mensagem fica só junto do campo); sem `aria-live`; une erros da tela e do `campos` da API; nunca o valor digitado; um por formulário (em Meus dados, dentro de cada seção). Entrar e "Esqueci minha senha" sem resumo. Critério novo em RNF-10 antes do código. |
| 6 | PE (a) | Entrar, aviso de chegada | "Entre para ver esta página." e "Conta criada…" continuam na tela junto com os erros dos campos (com senha errada já some). | Médio | Agora: qualquer recusa, da tela ou do servidor, tira o aviso de chegada. |
| 7 | PM, PE (b) | F6-5, visitante abre página protegida | Confirmado: o foco fica no `BODY`. A tela "Sem permissão" da `ProtectedRoute` não tem `h1`. Passar `focarTitulo` em outros caminhos quebraria o foco em "Senha" depois do cadastro (RF-01 / CA-11). | Médio | Agora: `focarTitulo` só no desvio da `ProtectedRoute` (o aviso já vem logo depois do `h1`); "Sem permissão" ganha `h1` focável. Testes nas três chegadas: protegida, cadastro e sessão expirada. |
| 8 | PM, PE (a) | F6-3, toasts do topo em 360 px | O toast de saída ocupa a faixa de 126 a 179 px, sobre o título. Se abrir espaço, a página desce e sobe de novo ao fechar em 3 s, e a pessoa toca no item errado; o toast não pausa ao toque. | Médio | Agora: abaixo de 768 px, o toast do topo abre espaço quando cruzaria o título ou um controle e pausa também ao toque (`pointerdown`); os avisos junto do item (RF-08 / CA-28) não mudam. |
| 9 | PM | F6-2, variações digitadas | "cad único" vira duas palavras; "bolsa-família" vira uma só; plurais e "vulnerabilidade" sozinha não casam por prefixo. | Médio | Agora: além da lista do usuário, "cad unico", "bolsa-familia", "vulneraveis", "vulnerabilidade", "auxilios", "beneficio de prestacao continuada" (sem "pobre" nem "carente"); um caso de teste por variação. |
| 10 | PM | F6-2, resultado só do público | Buscar "Bolsa Família" mostra só o público "baixa renda"; as de público geral, que também servem, não aparecem, e a pessoa conclui que nada é para ela (item 24 de `busca-ampliada.md`, adiado para a Fase 6). | Médio | Agora: quando a busca casa com um público, dica junto do resultado: "Veja também as oportunidades para o público geral." com link. Só tela; não muda a decisão B. |
| 11 | AB (organização falsa) | F6-2, termos de benefício | "BPC", "Bolsa Família", "auxílio" e "CadÚnico" são a isca dos golpes mais comuns; o sinônimo leva a toda oportunidade marcada "baixa renda", com ou sem relação com o benefício. | Médio | Agora: acrescentar os termos (decisão já tomada) e registrar o risco residual em `03-seguranca.md`. Fase 7: buscar esses termos no site publicado e conferir o resultado. |
| 12 | PE (d) | F6-1, rejeitar na lista | Sem o motivo abaixo da linha, o retorno é só o toast "Organização rejeitada." junto do item. | Baixo | Agora: manter o toast e o foco em "Ver histórico"; nada novo (critério 2). Conferir que Minha organização continua mostrando o motivo à organização. |

## Plano resumido (depois da decisão)

- **Contrato (sem método, campo nem endpoint novo):** RF-08 / CA-25 e CA-27, RS-15, RF-05 / CA-12,
  RF-32 (caso novo), RF-15 / CA-16 (termos), critério novo do resumo em RNF-10 e do S5 no campo
  de data; componente do resumo na lista de `classes.md`. Nenhuma migração.
- **Backend:** só `busca/sinonimos.txt` e testes do `SinonimosDaBusca`.
- **Frontend:** lista do ADMIN, Toast, ProtectedRoute/Entrar, dicas e Ajuda, campos de data,
  resumo nos formulários longos, dica do público geral na busca.
- **Navegador:** 360 e 1280 px como visitante, `CIDADAO`, `ORGANIZACAO` e `ADMIN` (conta de ADMIN
  local e uma organização rejeitada).

## Decisões do usuário

**2026-12-06:** itens 1 a 12 aprovados como recomendado, inclusive o 3 (F6-6 descartada) e o 4
(texto novo de "Cadastrei o e-mail errado"). No item 4, para `ORGANIZACAO`, o texto avisa que
excluir a conta tira as oportunidades do ar. Teste do ADMIN no navegador: backend local com
`ADMIN_EMAIL` e `ADMIN_SENHA` de teste só no ambiente do processo, sem tocar no `.env`; ao fim,
subir de novo com o `.env` normal e confirmar que a conta ADMIN local do usuário voltou a ser a
ativa.

Conta de teste criada no percurso: `fase6.persona.teste@example.com` (`tsugira_dev`).
