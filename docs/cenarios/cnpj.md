# Cenários antecipados — CNPJ no cadastro de organização

> Ideia do usuário registrada em 2026-12-04, durante a fatia 4 (sem interrompê-la). Skill
> `antecipar-cenarios` rodada em seguida. Nada desta lista é implementado sem a decisão do usuário.
> Onde entra no backlog: ver o ADR-039.

## A ideia, como o usuário a descreveu

- Campo **opcional**, porque coletivos e grupos comunitários informais não têm CNPJ e não podem
  ser excluídos. Validar os dígitos verificadores e não permitir o mesmo CNPJ em duas organizações.
- Selo verde **"CNPJ verificado"**, com ícone e texto (nunca só cor, contraste AA), na página da
  organização e nas oportunidades dela.
- O selo só aparece quando o ADMIN, na aprovação, consulta o CNPJ na Receita e marca **"Conferi o
  CNPJ na Receita: ativo e com nome compatível"**. Essa marcação fica no histórico de decisão, com
  autor e data.
- CNPJ só informado, sem essa conferência, não gera selo nenhum.
- Na análise do ADMIN: CNPJ exibido com link para a consulta pública na Receita. Sem CNPJ, a tela
  indica que a análise deve ser mais cuidadosa.
- Pendência futura: verificação automática da situação cadastral via BrasilAPI (ativo e razão
  social compatível). Quando existir, pode conceder o mesmo selo.

## Fatos que mudam a ideia

- **CNPJ alfanumérico.** Desde julho de 2026 a Receita emite CNPJ com letras nas 12 primeiras
  posições; só os 2 dígitos verificadores continuam numéricos (módulo 11 com as letras pelo valor
  ASCII). Teclado só numérico e validação só de dígitos recusariam justamente o coletivo que acabou
  de se formalizar. A confirmar na fonte da Receita antes do contrato.
- **A ideia reverte decisões escritas.** A P-4 (`02-requisitos.md`, 2026-12-01) diz que a
  organização não informa CNPJ; o RF-08 / CA-15 e o UC-26 usam `CNPJ_CONFERIDO` como exemplo de
  valor recusado. Os dois mudam junto.
- **Não existe página pública da organização.** O selo hoje só caberia no cartão e no detalhe da
  oportunidade e em Minha organização; uma página pública seria tela nova (RS-09 e RS-22 mudam).

## Riscos

| # | Origem | Tela ou ação | Risco | Recomendação | Decisão |
|---|---|---|---|---|---|
| 1 | AB, PM, PE | Selo público | O CNPJ é público e não prova quem cadastrou: quem copia CNPJ e nome de uma ONG real recebe o selo com razão. A leitora entende "garantido pelo governo, é seguro", e quem não tem selo (coletivos informais, ODS 10) parece suspeito. | Texto do fato, com data: "CNPJ conferido na Receita em dd/mm/aaaa", fora dos textos que a organização escreve; frase explicativa junto do selo ou na Ajuda ("Toda organização passa pela análise da equipe... Isso não garante a oportunidade: nunca pague para se inscrever"). Opcional mais forte: selo só com prova de vínculo (ADMIN escreve ao contato que consta na Receita). **Contraria o texto "CNPJ verificado".** | |
| 2 | AB, PM | Unicidade do CNPJ | Quem chega primeiro fica com o número (cadastro pendente, rejeitado ou de conta excluída); a ONG verdadeira recebe "já cadastrado" sem saída, e a recusa revela quais CNPJs estão na base. | Aceitar o repetido no cadastro e na edição e avisar só o ADMIN (como o nome repetido, RS-48, comparando também pela raiz); unicidade dura só entre CNPJs conferidos (409 na aprovação). **Contraria "não permitir o mesmo CNPJ".** | |
| 3 | AB, PM, PE | Editar o perfil depois da aprovação | A organização troca o CNPJ e o selo continua sobre um número não conferido. | Com selo, o CNPJ não muda (estende o RS-35) ou o selo sai até nova conferência; o selo é calculado no servidor, nunca campo de entrada; a cópia da decisão guarda o CNPJ. | |
| 4 | AB, PM | CNPJ de MEI e empresário individual (LGPD) | Pela consulta pública, leva ao nome civil, endereço e telefone de uma pessoa; o responsável pode digitar o próprio CPF. | Público vê só o selo, nunca o número; com 11 dígitos, "Isto parece um CPF..."; aviso de privacidade (RS-31) e exclusão da conta tratam o CNPJ. Decidir se MEI fica sem selo e se o número fica na cópia do histórico. | |
| 5 | PE, AB | Campo CNPJ no cadastro | Rótulo que parece obrigatório faz o coletivo desistir ou inventar número; máscara ao vivo e `maxLength` atrapalham colar e o leitor de tela; com e sem pontuação passam como números diferentes. | "CNPJ (opcional)" com a dica "Coletivos e grupos sem CNPJ também podem se cadastrar..."; sem máscara ao vivo; normalizar (sem pontuação, maiúsculas, 14 posições) antes de validar, gravar e comparar; aceitar o alfanumérico; recusar sequência repetida; erro só se algo foi digitado. | |
| 6 | AB, PM, PE | Caixa "Conferi o CNPJ na Receita" na aprovação | O ADMIN marca sem conferir, ou em organização sem CNPJ; "nome compatível" é subjetivo; a consulta da Receita tem captcha. | Caixa só quando há CNPJ, em grupo próprio, com a consequência escrita; o servidor recusa (400) sem CNPJ e não a aceita sozinha; CNPJ formatado com "Copiar CNPJ" e link fixo pelo `LinkExterno`. | |
| 7 | PE, AB | Aviso "sem CNPJ, análise mais cuidadosa" | Não diz o que conferir, vira estigma se vazar, e sugere que CNPJ só informado é menos arriscado. | Uma linha só para o ADMIN em "Dados para conferir": "Esta organização não informou CNPJ. Confira com mais atenção o site ou a rede social e o contato."; o mesmo cuidado para CNPJ informado e não conferido. | |
| 8 | AB, PM | Selo ao longo do tempo | CNPJ baixado depois da conferência continua com selo; se o ADMIN errou, o único remédio é rejeitar a organização. | Data no selo e ação "Retirar selo" com motivo, no mesmo histórico (critério 6). | |
| 9 | AB | Consulta automática pela BrasilAPI (futura) | Dá o selo sem olhar humano; base de terceiros defasada; falha aberta; consulta de CNPJ alheio pelo cadastro público. | Só mostrar ao ADMIN situação e razão social; quem decide é ele; chamada só do servidor, pedida pelo ADMIN, host fixo, falha vira "não foi possível consultar". ADR próprio. **Contraria "pode conceder o mesmo selo".** | |
| 10 | PM, PE, AB | Selo no cartão e no detalhe | Entra no nome acessível do link do título, quebra o cartão a 360 px, parece ser da oportunidade; imitado em texto na descrição. | Na linha "Organização" do cartão e em "Sobre a organização" do detalhe, ícone com `aria-hidden`, contraste AA; selo imitado em texto vira motivo de remoção (RF-18). | |

## Custo e encaixe

Uma migração (`organizacao.cnpj`, a data da conferência e a cópia em `decisao_organizacao`),
nenhum endpoint novo, cerca de 7 DTOs e 6 a 7 telas (cadastro, Minha organização, lista e janela
do ADMIN, histórico, cartão, detalhe), cerca de 8 sequências e RS-09, 12, 15, 16, 22, 30 a 33, 35
e 48. Não cabe num PR pequeno: entra como item da fatia 6 (ADR-039).

## Perguntas para o usuário (na abertura da fatia 6)

1. Texto do selo: "CNPJ conferido na Receita em dd/mm/aaaa" no lugar de "CNPJ verificado" (item 1)?
2. CNPJ repetido: aceitar e avisar o ADMIN, com unicidade só entre conferidos (item 2)?
3. O número aparece só para o ADMIN e a própria organização (item 4)? MEI fica sem selo?
4. Página pública da organização (tela nova) ou o selo fica nas oportunidades e em Minha organização?
5. A futura consulta pela BrasilAPI só informa o ADMIN, sem conceder o selo sozinha (item 9)?
