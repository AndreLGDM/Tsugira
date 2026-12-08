# 07 — Testes

> **Situação:** números da Fase 7 (verificação) registrados abaixo; atualizado ao fim de cada fatia.

## Estratégia

Ciclo TDD estrito (TDD): o teste é escrito a partir do diagrama de sequência e do
critério de aceitação, visto falhar e só então o código é escrito, em commits `test:` e
`feat:`/`fix:` separados. Cada critério e cada RS-xx aplicável tem teste com o identificador no
nome. A lista completa por critério está em [`06-rastreabilidade.md`](06-rastreabilidade.md).

| Camada | Ferramenta | Banco |
|---|---|---|
| Service | JUnit 5 + Mockito | nenhum: toda regra de negócio é testada aqui |
| Controller e cadeia de segurança | MockMvc com a aplicação inteira | `tsugira_test` (MySQL local; MySQL 8.4 no CI) |
| Repository | Spring Data JPA | `tsugira_test`, só para consultas próprias e restrições |
| Componente e página React | Vitest + Testing Library, serviços simulados | — |

O Flyway limpa e recria o `tsugira_test` antes da suíte e se recusa a limpar outro schema. A chave
`JWT_SECRET` dos testes é gerada a cada execução.

## Como rodar

| Para | Comando |
|---|---|
| Backend: testes | `cd backend; mvn test` |
| Backend: testes e cobertura (falha abaixo de 80 %) | `cd backend; mvn verify` |
| Frontend: testes | `cd frontend; npm test` |
| Frontend: lint e cobertura (falha abaixo de 70 %) | `cd frontend; npm run lint; npm run coverage` |

## Números por fatia

| Fatia | Backend: testes | Linhas em `service` | Linhas em `controller` | Frontend: testes | Linhas no frontend |
|---|---|---|---|---|---|
| 1 — Autenticação e cadastro | 139 | 100 % (141/141) | 93,0 % (40/43) | 71 | 99,25 % |
| PR do nome Tsugira (RF-28) | 139 | 100 % (141/141) | 93,0 % (40/43) | 89 | 99,27 % |
| PR da identidade visual (RF-28, RNF-02, RNF-09) | 139 | 100 % (141/141) | 93,0 % (40/43) | 119 | 98,42 % |
| PR do logo (RF-28 CA-1, RF-01 CA-9) | 139 | 100 % (141/141) | 93,0 % (40/43) | 122 | 99,38 % |
| PR de senhas (RF-01, RF-04, RNF-09, RS-01 a RS-03, RS-17, RS-29, RS-46, RS-47) | 272 | 97,8 % (175/179) | 93,5 % (43/46) | 389 | 98,9 % |
| PR 4, base de usabilidade (RNF-10, RF-01 CA-14 e CA-21, RF-32, RF-06, RS-07, RS-27) | 281 | 97,8 % (175/179) | 93,5 % (43/46) | 741 | 99,58 % |
| 2 — Organizações e aprovação (RF-03, RF-04 CA-11 e CA-12, RF-06, RF-07, RF-08, RNF-10, RS-09, RS-10, RS-16, RS-17, RS-21, RS-26) | 533 | 98,6 % | 96,6 % | 1159 | 99,34 % |
| 3 — Categorias (RF-09, RF-10 CA-1 e CA-3, RS-12, RS-16, RS-17, RS-20, RS-22, RS-23, RS-49) | 810 | 98,9 % | 97,0 % | 1265 (42 arquivos) | 99,25 % |
| 4 — Oportunidades (RF-11 a RF-18, RF-03 CA-13, RF-07 CA-6, RF-08 CA-9 e CA-21, RF-09 CA-20, RNF-10, RS-08 a RS-17, RS-20 a RS-23, RS-35, RS-48, RS-50) | 1147 | 99,3 % (550/554) | 97,7 % (84/86) | 1561 (52 arquivos) | 98,93 % |
| 5 — Inscrições (RF-19 a RF-24, RF-13 CA-8, RF-16, RNF-10 CA-12, RS-06, RS-08 a RS-14, RS-16, RS-17, RS-20, RS-22, RS-23, RS-26, RS-30, RS-31, RS-33, RS-43, RS-48) | 1325 | 99,2 % (646/651) | 97,9 % (94/96) | 1705 (57 arquivos) | 98,63 % |
| 6 — Usuários e indicadores (RF-03 CA-14, RF-05, RF-07 CA-7, RF-08, RF-16 CA-14, RF-25 a RF-27, RF-29, RF-30, RF-32, RNF-08, RS-15, RS-29, RS-32, RS-33, RS-36 a RS-42, RS-46, RS-47, RS-50 a RS-52; ADR-039 a ADR-041) | 1626 | 99,0 % (881/890) | 98,2 % (112/114) | 1965 (67 arquivos) | 98,73 % |
| Ajustes de interface (RNF-10 CA-4, CA-7 e CA-17, RNF-02, RF-04 CA-1, RF-01 CA-10, RF-03 CA-7, RF-06 CA-7, RF-29 CA-1, RF-30, RNF-10 CA-18; só frontend) | 1725 | 99,0 % (885/894) | 98,3 % (114/116) | 2055 (67 arquivos) | 98,74 % |
| Publicação de teste (RS-04, RS-24, RS-27, RS-29, RS-33, RS-41, RS-42, RS-53 a RS-55, RF-25 CA-11 a CA-18, RNF-08 CA-2 a CA-4, RNF-10 CA-14 e CA-19, RF-01 CA-22, RF-03 CA-15, RF-15 CA-14 e CA-15, RF-28 CA-1) | 1792 | 99,0 % (898/907) | 98,3 % (114/116) | 2150 (69 arquivos) | 98,83 % |
| Busca ampliada (RF-15, RF-16 CA-16, RNF-08 CA-4 e CA-5, RS-09, RS-56; ADR-044) | 1886 | 98,8 % (service + controller) | (junto com service) | 2199 (69 arquivos) | 98,85 % |
| Cidade pela lista do IBGE (RF-03 CA-17 e CA-18, RF-07 CA-8 e CA-9, RF-11 CA-19, RF-12 CA-7, RF-13 CA-11, RF-15 CA-6, RF-16 CA-17, RS-57; ADR-045) | 2095 (0 falhas) | 98,5 % (service + controller) | (junto com service) | 2338 (72 arquivos) | 98,92 % |
| Acesso com sessão ativa e Ajuda por perfil (RF-01 CA-23, RF-03 CA-19, RF-04 CA-13 e CA-14, RF-13 CA-13, RF-29 CA-15 a CA-17, RF-30 CA-6, RF-32 CA-4 a CA-6, RNF-10 CA-17 e CA-20, RS-41, RS-43; só frontend) | 2093 (0 falhas; backend sem mudança) | 98,5 % (service + controller) | (junto com service) | 2497 (73 arquivos) | 98,90 % (2790/2821) |
| Fase 6, integração (RF-01 CA-13 e CA-14, RF-02 CA-7, RF-03 CA-10, RF-04 CA-11, RF-05 CA-12, RF-06 CA-6, CA-7 e CA-9, RF-08 CA-25 e CA-27, RF-15 CA-16 e CA-20, RF-32 CA-1 e CA-4, RNF-10 CA-4, CA-11, CA-14, CA-15 e CA-21, RS-03, RS-10, RS-15, RS-17, RS-32, RS-34, RS-36, RS-41, RS-46) | 2141 (0 falhas) | 98,5 % (service + controller) | (junto com service) | 2681 (74 arquivos) | 99,03 % (2876/2904) |
| Fase 7, verificação (RF-01 CA-13 e CA-24, RF-02 CA-9 e CA-10, RF-13 CA-14, RF-15 CA-6 e CA-21, RNF-03 CA-1 e CA-2, RNF-09 CA-6, RNF-10 CA-22 e CA-23, RS-16, RS-23, RS-26, RS-33, RS-34; ADR-046) | 2469 (0 falhas) | 98,5 % (service + controller) | (junto com service) | 2772 | 99,03 % |
| Fase 8, entrega (RNF-10 CA-22, exceção do visitante; só frontend) | 2469 (0 falhas) | 98,5 % (service + controller) | (junto com service) | 2780 | 99,03 % |
| Descrição no cartão (RF-15 CA-22, RF-12 CA-8, RNF-08, RS-16, RS-20; migração V6) | 2491 (0 falhas) | 98,5 % (service + controller) | (junto com service) | 2795 (75 arquivos) | 99,03 % (2885/2913) |

Mínimos: 80 % de linhas em `service` e `controller` (JaCoCo) e 70 % de linhas no frontend (v8).

Fase 7: `mvn verify` com 2469 testes e 0 falhas; lint limpo; frontend com 2772 testes. Suítes novas:

- `PaginaInterceptorTest`: o teto de `page` (42 949 672) é aplicado num único ponto às 6 listagens (RS-26, RNF-03 CA-2).
- `EntradaHostilTest`: 23 operações com corpo e 6 listagens recebem entrada hostil (corpo ilegível, data extrema, texto fora do formato) e nunca respondem 500 (RS-23, RS-34, RNF-03 CA-1).
- Casos de data extrema (`+999999999-12-31`, `-999999999-01-01`, `0999-12-31`, `2026-02-30`) e de 29/02 (idade completada em 1º/03) em `UsuarioServiceTest` e nos controllers de cadastro (RF-02 CA-9, RS-34).

Capturas da Fase 7 (dados fictícios): cadastro com a mensagem dos 120 anos junto do campo,
[cidadão em 360](img/fase7-cadastro-120-anos-360.png) e
[organização em 1280](img/fase7-cadastro-organizacao-120-anos-1280.png); as demais estão em
`img/fase7-*.png`.

Capturas do PR de senhas (dados fictícios; cadastro em 360, 768 e 1280 px):
[360](img/senhas-cadastro-360.png), [768](img/senhas-cadastro-768.png) e
[1280](img/senhas-cadastro-1280.png) (senha fraca, lista e motivo);
[senha forte em 768](img/senhas-cadastro-forte-768.png);
[80 caracteres colados](img/senhas-cadastro-longa-360.png);
[colar bloqueado em "Confirmar senha"](img/senhas-confirmar-colar-360.png);
[caractere fora do conjunto](img/senhas-cadastro-caractere-360.png);
[aviso de senha longa no login](img/senhas-entrar-aviso-360.png);
[balão de senha vazada abaixo do campo, 360](img/senhas-vazada-360.png),
[768](img/senhas-vazada-768.png) e [1280](img/senhas-vazada-1280.png)
(`Senha123@`, consulta simulada no navegador; "fraca" sem motivo).
As capturas do cadastro foram refeitas na quarta rodada, com o aviso de privacidade sem a senha.
