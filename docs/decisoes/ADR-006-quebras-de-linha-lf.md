# ADR-006 — Quebras de linha em LF, fixadas no `.gitattributes`

**Situação:** decidida pelo usuário na Fase 1 (2026-12-01).

**Contexto.** A máquina de desenvolvimento é Windows, com `core.autocrlf=true`: a cada troca de
branch o git regravava os arquivos em CRLF. O índice de documentação usado no desenvolvimento, que reprocessa um arquivo quando os bytes
mudam, passou a tratar os 48 documentos como alterados sem terem mudado.

**Decisão.** O `.gitattributes` da raiz define `* text=auto eol=lf`, com as exceções
`*.bat text eol=crlf` e `*.cmd text eol=crlf`. Os arquivos rastreados foram regravados em LF.

**Alternativas.** Mudar `core.autocrlf` na máquina: vale só para ela, não para quem clonar.
Reprocessar o índice de documentação a cada troca de branch: custo alto e retrabalho.

**Consequência.** Os arquivos ficam em LF no disco em qualquer máquina e no CI (Linux), e o índice
de documentação reconhece o que não mudou. Editores no Windows precisam respeitar LF.
