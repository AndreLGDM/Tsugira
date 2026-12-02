# ADR-030 — Trocar ou redefinir a senha encerra as outras sessões da conta

- **Situação:** Aceito (planejamento das lacunas, 2026-12-02); o usuário decidiu PL-1 e PL-2.
- **Contexto.** O JWT é sem estado e vale 30 minutos (ADR-008); trocar a senha não derrubava
  sessão aberta (RR-5). Quem troca ou redefine a senha quer tirar da conta quem entrou nela, ou
  quem a criou antes com o e-mail da pessoa (RR-1); sem corte, ele seguiria dentro até vencer.
- **Decisão.** Ao gravar a senha nova, a conta guarda o instante, truncado para o segundo; na
  leitura do usuário que o RS-06 já faz, token com `iat` anterior a esse corte recebe 401. Na
  redefinição (RF-29) caem todas, sem sessão nova. Na troca (RF-05) a resposta devolve um cookie
  com token novo: vale `iat` igual ao corte, pois o `iat` é em segundos (RS-40).
- **Alternativas.** Aceitar os 30 minutos: o invasor segue lendo e publicando. Encerrar também a
  sessão que troca: a pessoa teria de entrar de novo. Corte arredondado para cima: recusaria o
  login seguinte. Lista de tokens revogados ou versão da senha no token: estado a guardar.
- **Consequência.** Uma coluna em `usuario`, sem consulta nova. A troca passa a emitir token, só
  depois de conferir a senha atual. Token do mesmo segundo, anterior à troca, sobrevive (RR-5).
