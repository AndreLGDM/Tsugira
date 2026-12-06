# Cenários da busca ampliada

> Skill `antecipar-cenarios`, 2026-12-05. Pré-mortem (`product-analyst`), casos de abuso
> (`security-architect`) e percurso por personas (`ux-reviewer`, pelo Playwright no site publicado,
> em 360 e 1280 px). Escopo de partida: `docs/ESTADO.md`, "Próximo passo exato", item 2.
> Nada desta lista é implementado sem a decisão do usuário.

| # | Técnica (e ator) | Tela ou ação | Risco: o que acontece | Impacto | Recomendação |
|---|---|---|---|---|---|
| 1 | Pré-mortem; abuso (operador, conta de demonstração compartilhada) | Selo de demonstração | Nada no banco marca a oportunidade como fictícia. Se o selo depender só de `DEMO_ATIVA`, desligar a variável com os dados no banco deixa as fictícias (com ruas reais, como a Rua da Aurora, 100) sem aviso. Gravada por oportunidade, a marca não pega o que a conta de demonstração publicar depois. | Alto | Agora: booleano `demonstracao` na busca e no detalhe, calculado no servidor pela organização dona (responsável na lista fixa de e-mails da carga), nunca lido de requisição (RS-56 novo). **Contraria** "com `DEMO_ATIVA` ligada". |
| 2 | Pré-mortem; personas (a, c); abuso | Detalhe → "Inscrever-se" | O aviso fica só junto do local. A 360 px a pessoa rola até o botão e se inscreve num curso fictício; nome, e-mail e mensagem dela vão para uma conta de senha compartilhada. | Alto | Agora: repetir "Oportunidade fictícia, criada para demonstração." junto de "Inscrever-se". Bloquear a inscrição é regra de negócio (pergunta A). |
| 3 | Pré-mortem; personas (a) | Texto do selo | "Demonstração" pode ser lido como "aula demonstrativa", um evento real. | Alto | Agora: selo "Exemplo fictício". **Contraria** a palavra "Demonstração". |
| 4 | Pré-mortem; personas (a); abuso | Site sem a faixa do topo | Cadastro, login e telas sem cartão não dizem mais que o site é de teste e temporário; a pessoa digita dados reais. | Alto | Agora: uma linha no rodapé e no aviso de privacidade do cadastro, usando o `demonstracao` dos indicadores, que já existe, sem empurrar conteúdo. Acrescenta um aviso que não foi pedido. |
| 5 | Pré-mortem; personas (a) | Várias palavras | Com E entre palavras, frases ditas ("quero um curso de costura perto de casa.") dão zero: "quero", "perto", "casa" e a pontuação não casam com nada. | Alto | Agora: pontuação vira separador; somar às palavras de ligação as de intenção (quero, preciso, procuro, gratuito...), nunca ignorar a única palavra; da 6ª palavra em diante, ignorada sem erro; texto só com palavras de ligação conta como vazio. Voltar a OU quando o E dá zero: pergunta B. |
| 6 | Personas (c) | "Buscar" com a rede lenta | Sem estado de carregando; a 360 px o "Carregando..." e o aviso de falha ficam abaixo da área visível, e nada muda na tela por até 20 s. | Alto | Agora: `carregando` do `Button` ("Buscando...") e o aviso de falha trazido para a área visível. |
| 7 | Personas (b) | Categoria e Público pelas setas | Cada seta já busca e cria uma entrada no histórico: o leitor anuncia vários resultados e "Voltar" passa por cada passo (WCAG 3.2.2, NBR 17225). | Alto | Agora: as listas só valem ao tocar em "Buscar", que fica logo abaixo. **Revê** o "aplica ao escolher" atual do RF-15. |
| 8 | Abuso (golpista com oportunidade removida) | Consulta reescrita | Um parêntese errado ou um ramo novo fora do filtro de disponível e aberta devolve à busca oportunidade removida, encerrada ou de organização não aprovada. | Alto | Agora: repetir o teste do RS-14/RS-18 casando só por cidade, categoria, público, sinônimo e com duas palavras. |
| 9 | Pré-mortem; personas (a) | Placeholder e sugestões da lista vazia | "Ex.: informática, Recife, mulheres" copiado dá zero na demonstração, e as vírgulas sugerem "qualquer uma". "documento" também dá zero (nenhuma oportunidade publicada em Documentação). | Médio | Agora: exemplos que achem algo na demonstração, conferidos por teste; placeholder sem vírgula ("Ex.: informática em Recife"). **Contraria** os textos decididos. |
| 10 | Pré-mortem | Cidade no texto livre | Com "contém", "rio" casa com "horário" e "voluntário"; aparecem outras cidades. | Médio | Agora: casar pelo começo da palavra. Muda o "procura o trecho" do CA-14. |
| 11 | Pré-mortem | "Recife PE" | A UF não é procurada, e "pe" vira "periferia" pelo prefixo dos sinônimos. | Médio | Agora: ignorar sigla de UF quando há outra palavra; sinônimo por prefixo só com 3 letras ou mais. |
| 12 | Pré-mortem; personas (a, b) | Validar ao sair do campo | Mensagem dupla, que some e volta; escolher numa lista devolve o foco ao campo inválido e abre o teclado; "caracteres" não é palavra do público; dica e placeholder repetidos. | Médio | Agora: uma mensagem por campo, mantida no envio; foco no campo só ao enviar; "Digite pelo menos 2 letras ou apague o campo." e "Use no máximo 80 letras."; dica visível por `aria-describedby`, sem repetir o placeholder. |
| 13 | Pré-mortem; personas (a) | Lista vazia com filtro | A mensagem manda tentar palavras, mas a causa é o público ou a categoria; "Limpar filtros" fica acima, fora da vista a 360 px. | Médio | Agora: com filtro, acrescentar "Ou limpe os filtros acima." (sem botão). **Contraria em parte** o texto único. |
| 14 | Pré-mortem; abuso (ADMIN) | Dicionário × CRUD de categorias | Renomear ou remover categoria tira os sinônimos sem aviso; rótulo de tela mudado deixa de ser achado. | Médio | Agora: dicionário pela chave de comparação do nome, entrada órfã ignorada, testes contra as categorias da V2 e os rótulos do RNF-10 / CA-6; o nome da categoria continua procurado sempre. |
| 15 | Personas (a, d) | Nome da organização | "Instituto Trilha" dá zero: quem ouviu falar da organização, ou o ADMIN com uma denúncia, não acha as oportunidades dela. | Médio | Agora: incluir o nome da organização (já aparece no cartão); modalidade fica de fora. Amplia o escopo decidido. |
| 16 | Personas (b) | Detalhe aberto pelo cartão | "Buscar oportunidades" já tem `aria-current="page"` no detalhe, e o foco fica no `body`. | Médio | Agora: `aria-current="true"` no detalhe e foco no `h1` (critério 15). |
| 17 | Abuso (organização oportunista) | Descrição cheia de palavras | Encher a descrição de cidades e públicos põe a oportunidade em toda busca; a edição não deixa histórico. | Médio | Agora: registrar como risco residual, com cidade e UF sempre no cartão. Depois: ordenar pelo campo que casou. |
| 18 | Abuso (anônimo) | Busca em rajada | 5 palavras × 5 colunas com `LIKE`, sem índice, num servidor de 0,2 vCPU. | Médio | Agora: tetos com teste (80 caracteres antes de tudo, 5 palavras, público por código com `in`). Depois, antes de uso real: limite de taxa ou FULLTEXT, com ADR. |
| 19 | Abuso (externo) | `%`, `_` e barra no texto | Mudar a assinatura desloca o escape posicional, e mais colunas multiplicam onde ele pode faltar. | Médio | Agora: um ponto só de escape, só parâmetros, testes do RS-18 em MySQL real para cada palavra e coluna; RS-18 reescrito antes do código. |
| 20 | Abuso (privacidade) | Termos do próprio grupo no campo | "migrante", "baixa renda" ficam no histórico do telecentro e no registro de acesso da hospedagem. | Médio | Agora: dicionário sem termo de saúde, religião, etnia ou orientação sexual; nunca devolvido pela API nem em log; a resposta não diz qual sinônimo casou (RS-33). |
| 21 | Abuso | `GET /api/oportunidades/cidades` | Sem o campo Cidade, sobra uma operação pública sem tela. | Baixo | Agora: apagar operação, parâmetro `cidade`, consulta, testes e diagrama; RS-09 de 13 para 12 pares. |
| 22 | Abuso | Texto enorme | Separar palavras com expressão regular antes do teto. | Baixo | Agora: aparar, conferir 2 a 80, só então separar por espaço; teste com vários KB respondendo 400. |
| 23 | Personas (a, b, d) | Selo no cartão | Dentro do link ou como região viva, o leitor ouve o selo em cada anúncio; igual à pílula "Para mulheres", parece filtro. | Baixo | Agora: texto comum depois do título, fora do link, com estilo próprio (contorno neutro). |
| 24 | Pré-mortem | Atalho "Oportunidades para mulheres" | Não mostra as de público geral, que também servem; parece haver pouca coisa. | Baixo | Fase 6: dica "Veja também as oportunidades para o público geral." |

## Perguntas ao usuário

- **A.** Bloquear a inscrição em oportunidade de demonstração? Recomendação: não (quem avalia
  percorre o fluxo inteiro); o aviso junto do botão (item 2) basta.
- **B.** Quando o E entre palavras der zero, voltar a OU? Recomendação: não (resultado previsível); o
  item 5 resolve as frases ditas.
- **C.** Aceitar "carente" e "pobre" como sinônimos (nunca exibidos, mas o dicionário é público no
  repositório)? Recomendação: não.
- **D.** O ESTADO cita o RS-31, mas o enunciado dele (aviso de privacidade) não muda. Mudam a ameaça
  da faixa, o RR-32, a PT-12 e a decisão 6, e entra o RS-56 (marca de demonstração).

## Decisões do usuário (2026-12-05)

- **Itens 1 a 23: agora, como recomendado**, inclusive os que revêem decisões anteriores (1, 3, 4,
  7, 9, 13 e 15). **Item 24:** Fase 6.
- **A:** não bloquear a inscrição. **B:** sem volta a OU. **C:** "carente" e "pobre" ficam fora do
  dicionário. **D:** de acordo (RS-31 sem mudança; mudam ameaça da faixa, RR-32, PT-12, decisão 6; RS-56 novo).
- **Pedido novo, em PR próprio logo depois deste:** cidade pela lista oficial do IBGE (arquivo
  estático versionado, sem chamar a API do IBGE em execução); UF e cidade com autocompletar
  acessível (combobox) no cadastro de organização e na criação e edição de oportunidade; o backend
  confere que a cidade existe na UF (400 "Escolha uma cidade da lista.") e guarda o código IBGE;
  dados existentes que não baterem ficam sinalizados para correção, sem apagar.
- **Pedido do usuário no meio da fatia (2026-12-05), só apresentação:** cartões da mesma linha da
  grade com a mesma altura (pelo maior, conteúdo no topo), contando o selo novo e endereços que
  quebram linha; selos ("Para mulheres" e "Exemplo fictício") numa faixa própria no topo de todos
  os cartões, sempre na mesma posição; com o selo "Para mulheres", o cartão não repete
  "Público: Mulheres" (fica o selo, que já diz o público; o detalhe não muda). Decidido pelo
  orquestrador: a faixa vem depois do título no código, para o leitor de tela ouvir o título
  primeiro (RS-56), e sobe ao topo só no visual; existe vazia nos cartões sem selo.
