# ADR-034 — A tela completa o link com `https://`; o servidor continua estrito

- **Situação:** Aceito (fatia 2, 2026-12-03), por decisão do usuário, inclusive a recusa do `@` (LK-4). Revê a mensagem única da PA-3, item 1.
- **Contexto.** O RS-21 recusava todo link que não começasse com `https://`, com uma só mensagem.
  Quem digitava `exemplo.org`, como se escreve no dia a dia, era barrado sem entender o motivo.
- **Decisão.** Nos formulários, ao sair do campo e antes do envio, o texto sem `:` (logo, sem esquema),
  sem espaço, sem `@` e com ponto no nome ganha `https://` na frente. Só isso: não troca `http://` nem
  corrige nada. O servidor não completa: aceita só `https://` com nome de servidor, sem `@` antes da primeira
  `/`, até 255 caracteres. Duas mensagens, iguais na tela e no 400: uma para `http://`, outra para o resto.
- **Alternativas.** Completar no servidor: a regra de segurança passaria a adivinhar, e a API gravaria
  o que ninguém escreveu. Trocar `http://` por `https://`: o site pode não ter `https`. Reconhecer porta pela forma (`exemplo.org:8443`):
  `javascript:1` também viraria endereço aceito. Recusar tudo, como antes: trava o uso. Aceitar `@`: `https://www.gov.br@site-falso.example` disfarça o destino.
- **Consequência.** A segurança não depende da tela: sem ela, vale a regra de sempre. Endereço com
  porta ou `:` no caminho, sem protocolo, não é completado: a pessoa o digita completo (LK-1).
  Exibição inalterada. Nenhuma biblioteca nova. Regra, mensagens e testes no RS-21 de `docs/03-seguranca.md`.
