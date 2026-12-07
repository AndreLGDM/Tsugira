# Auditoria do código — Fase 7 (2026-12-07)

Feita com a skill `ponytail:ponytail-audit` pelo `code-reviewer`, sem editar nada, sobre o backend,
o frontend, `netlify.toml`, `backend/Dockerfile` e o CI. Regra de decisão do usuário (F7-18 de
[`cenarios/fase-7.md`](cenarios/fase-7.md)): a auditoria só gera relatório; na Fase 7 corrige-se
apenas (a) caminho que dê 500 com entrada de cliente, (b) segurança de impacto alto e (c) o que
fere os critérios de tela do usuário. O resto fica registrado como conhecido.

**Carga assumida:** projeto de curso, poucos usuários ao mesmo tempo, uma instância (Northflank,
512 MiB, 0,2 vCPU, 5 conexões), catálogo de dezenas de itens; volume em massa aceito no RR-3.

**Fora do relatório, de propósito:** os itens F7-1 a F7-26 (já tratados na fase) e os riscos
aceitos em `03-seguranca.md` (RR-3, RR-4, RR-10, RR-14 / ADR-019).

## Resultado

- (a) 500 com entrada de cliente: nada além do que a Fase 7 já corrige (ordenações vindas do
  cliente são descartadas, corridas de chave única viram 409, enums validados antes do `valueOf`).
- (b) segurança de impacto alto: nada.
- (c) critérios de tela: nada.
- Nenhum achado remove controle de segurança.

## Achados (todos "conhecido")

| # | Onde | O que é | Impacto | Correção mínima |
|---|---|---|---|---|
| 1 | `UsuarioService.nomeAparado`/`aparar`; `OrganizacaoService.preencher` | O nome da pessoa passa só pelo `aparar` (espaços e U+00A0), e a descrição da organização só pelo `strip()`: dois espaços de largura zero, ou uma marca de inversão de direção, viram um nome invisível ou embaralhado nas listas do ADMIN e de inscritos (RS-16 normaliza os outros textos por `TextoNormalizado`) | Baixo a médio | Usar `TextoNormalizado.normalizar` e exigir uma letra no nome; `semInvisiveis` na descrição; um teste por campo e uma linha no RS-16 |
| 2 | `OrganizacaoService` (janela de aprovação), `OrganizacaoRepository.findByIdNotOrderByIdAsc`, `Organizacao.usuario` | Para avisar nome repetido, lê todas as organizações, com uma consulta extra por responsável (carga imediata do `@ManyToOne`) | Nenhum na carga atual; o caminho que pior cresce | `fetch = LAZY` em `Organizacao.usuario`, com a suíte inteira verde (depois da entrega) |
| 3 | Leitura de `?pagina=` nas listas (`AdminOrganizacoesPage`, `AdminUsuariosPage`, `InscricoesOportunidadePage`, `MinhasInscricoesPage`, `MinhasOportunidadesPage`) | Acima do inteiro, a API responde a página 0 e a tela mostra "Página 3000000000 de 1" | Baixo (só quem digita a URL) | Se `resultado.pagina !== pagina - 1`, reaproveitar o `irPara` da "página que sumiu" |
| 4 | `Oportunidade` (organização, categoria), `Organizacao.usuario` | A busca pública faz uma consulta extra por organização, responsável e categoria da página | Desprezível na demonstração | O mesmo do 2, ou `@EntityGraph` só na busca |
| 5 | `frontend/src/App.jsx` (`emBreve`) | Marcador "Em breve" que nenhuma rota usa; `05-arquitetura.md` ainda o descreve | Nenhum | Apagar a constante e o valor padrão, e a frase do documento |
| 6 | `frontend/src/textosDeLista.js` (`MOTIVO_DENUNCIA`, `SITUACAO_DENUNCIA`) | Rótulos do RF-31 (denúncia, desejável), que não foi construído | Nenhum | Apagar as constantes e os casos do teste |
| 7 | `backend/Dockerfile` | Sem camada de dependências: cada mudança de código baixa o Maven inteiro no build | Só tempo de deploy | `RUN mvn -B dependency:go-offline` entre o `pom.xml` e o `src` |

**Veredito:** saudável dentro da regra F7-18. Enxugamento possível: cerca de 20 linhas de
produção e 12 de teste (achados 5 e 6 e o `aparar` do 1), nenhuma dependência a menos.

**Não conferido:** os arquivos em mudança na Fase 7 no momento da auditoria (tratador de erros,
interceptor de paginação, datas, ícones, cadastros, busca, topo), o restante das páginas do
frontend (modal e foco, CSS, responsividade), as migrações além das restrições únicas, o
dicionário da busca e os validadores de CNPJ e senha por dentro; as suítes não foram rodadas
durante a auditoria.
