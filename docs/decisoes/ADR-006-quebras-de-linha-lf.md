# ADR-006 — Quebras de linha em LF, fixadas no `.gitattributes`

**Situação:** decidida pelo usuário na Fase 1 (2026-12-01).

**Contexto.** A máquina de desenvolvimento é Windows, com `core.autocrlf=true`: a cada troca de
branch o git regravava os arquivos em CRLF. O cache semântico do graphify usa os bytes do arquivo
como chave, então os 48 documentos passaram a ser tratados como alterados sem terem mudado.

**Decisão.** O `.gitattributes` da raiz define `* text=auto eol=lf`, com as exceções
`*.bat text eol=crlf` e `*.cmd text eol=crlf`. Os arquivos rastreados foram regravados em LF.

**Alternativas.** Mudar `core.autocrlf` na máquina: vale só para ela, não para quem clonar.
Reextrair os documentos a cada fase: custo alto de tokens e troca de todos os nós do grafo.

**Consequência.** Os arquivos ficam em LF no disco em qualquer máquina e no CI (Linux), e o cache
do graphify reconhece o que não mudou. Editores no Windows precisam respeitar LF.
