# ADR-030 — A redefinição de senha encerra as sessões abertas da conta

- **Situação:** Proposto (planejamento das lacunas, 2026-12-02); aguarda a aprovação do usuário.
- **Contexto.** O JWT é sem estado e vale 30 minutos (ADR-008); trocar a senha não derruba sessão
  aberta (RR-5). A redefinição por e-mail é o remédio de quem perdeu a conta: quem entrou nela, ou
  a criou antes com o e-mail da pessoa (RR-1), continuaria dentro até o token vencer.
- **Decisão.** A redefinição grava na conta o instante em que ocorreu, truncado para o segundo. Na
  leitura do usuário que o RS-06 já faz a cada requisição, token com `iat` anterior a esse
  instante recebe 401. A resposta apaga o cookie e não cria sessão: a pessoa entra com a senha
  nova (RS-40).
- **Alternativas.** Aceitar os 30 minutos, como no RR-5: sem código, mas o invasor segue lendo e
  publicando justo quando a dona retoma a conta. Lista de tokens revogados ou versão da senha no
  token: estado de sessão a guardar, ou outro conteúdo no JWT. Trocar a chave: derruba todos.
- **Consequência.** Uma coluna em `usuario` e uma comparação onde o usuário já é lido, sem
  consulta nova. A troca de senha de "Meus dados" segue no RR-5 até o usuário decidir (PL-2).
