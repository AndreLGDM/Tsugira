# ADR-042 — Uma só conta `ADMIN` ativa: a do `ADMIN_EMAIL` atual

- **Situação:** Aceito em 2026-12-05; pedido do usuário, obrigatório antes de publicar. Os casos (a) a (c) são decisão dele; o caso 4 (PT-7) e o caso 7 (PT-8 de `03-seguranca.md`) foram decididos no mesmo dia pela opção mais segura e estão registrados no PR, para ele conferir. Completa o ADR-012.
- **Contexto.** A inicialização criava a conta do `ADMIN_EMAIL` se ela não existisse e não tocava nas outras (ADR-012). Trocar o `ADMIN_EMAIL` deixava a conta antiga como `ADMIN` ativa: o `tsugira_dev` chegou a quatro, uma delas de um teste no navegador do `/gate`. Na publicação, trocar o `ADMIN_EMAIL` é o que se faz quando a conta foi comprometida.
- **Decisão (RS-55).** Em toda inicialização, numa transação só, com as conferências antes de qualquer gravação:
  1. `ADMIN_EMAIL` vazio: nada muda.
  2. `ADMIN_EMAIL` de conta que existe e não é `ADMIN`: o backend não inicia, com mensagem sem o e-mail. Nunca promove: o e-mail não é confirmado no cadastro (RR-1), e promover daria a administração a quem se cadastrou antes com o endereço.
  3. A conta do `ADMIN_EMAIL` existe como `ADMIN` e está desativada: é reativada, com registro (motivo `ADMIN_EMAIL atual`). A senha não muda.
  4. `ADMIN_EMAIL` sem conta e `ADMIN_SENHA` vazia: o backend não inicia.
  5. Confirmada a conta atual, toda outra conta `ADMIN` ativa é desativada, com registro (motivo `ADMIN_EMAIL alterado`) e com os mesmos efeitos da desativação feita pelo `ADMIN`: 401 na requisição seguinte e pedido de redefinição apagado (RS-06, RS-37).
  6. Autor "sistema": a coluna do autor em `decisao_usuario` passa a aceitar nulo, por uma migração que só tira a obrigação. Pela API, o autor continua sendo o `ADMIN` da sessão.
  7. Fora da inicialização, a regra também vale: reativar pela tela ou pela API (UC-32) uma conta `ADMIN` que não é a do `ADMIN_EMAIL` atual responde 409, sem gravar nada.
- **Alternativas.** Rebaixar o perfil das contas antigas: muda perfil, o que o RS-12 proíbe, e apaga quem foi `ADMIN`. Excluir as contas antigas: perde o vínculo com os registros que elas assinaram. Autor com id 0 ou com o id da conta nova: número sem conta, ou autoria falsa. Conta "sistema" na tabela de usuários: mais uma conta para proteger. Só avisar no log: ninguém lê.
- **Consequência.** Os testes no navegador do `/gate` que sobem o backend com outro `ADMIN_EMAIL` desativam a conta real do `.env`, e a subida normal seguinte a reativa (caso 3); os testes automáticos só usam o `tsugira_test`. Uma conta `ADMIN` antiga só volta a valer trocando o `ADMIN_EMAIL` e reiniciando; o que a regra não cobre está no RR-33.
