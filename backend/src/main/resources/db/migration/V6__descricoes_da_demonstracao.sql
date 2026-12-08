-- Troca a descricao das quatro oportunidades da demonstracao por textos mais completos (decisao do usuario em 2026-12-08).
-- Mexe so nessas quatro: cada UPDATE so age onde titulo e descricao sao exatamente os antigos. A comparacao e binaria
-- (utf8mb4_bin) porque a tabela e utf8mb4_0900_ai_ci, que ignora acento e caixa e atingiria textos editados por organizacoes.
-- Nao toca em editada_em, para nao gerar o aviso "oportunidade editada" de RF-20 / CA-7; versao + 1 faz um formulario
-- aberto antes da troca receber conflito em vez de sobrescrever o texto novo. Sem INSERT nem DELETE.

UPDATE oportunidade SET descricao = 'Curso de computador e internet, do zero, em turmas pequenas e com material emprestado.', versao = versao + 1
WHERE titulo COLLATE utf8mb4_bin = 'Informática básica para adultos'
  AND descricao COLLATE utf8mb4_bin = 'Aulas de computador e internet, do zero, em turmas pequenas e com material emprestado.';

UPDATE oportunidade SET descricao = 'Oficina para usar o celular com segurança, reconhecer golpes no WhatsApp e no PIX e proteger contas e senhas.', versao = versao + 1
WHERE titulo COLLATE utf8mb4_bin = 'Segurança na internet e golpes digitais'
  AND descricao COLLATE utf8mb4_bin = 'Oficina para aprender a identificar golpes e proteger contas e senhas no celular.';

UPDATE oportunidade SET descricao = 'Curso de corte e costura para iniciantes, com orientação para vender o que produz e ganhar uma renda extra.', versao = versao + 1
WHERE titulo COLLATE utf8mb4_bin = 'Costura e geração de renda para mulheres'
  AND descricao COLLATE utf8mb4_bin = 'Curso de corte e costura com orientação para vender o que se produz.';

UPDATE oportunidade SET descricao = 'Encontro para montar o currículo, treinar para a entrevista e conseguir o primeiro trabalho com carteira assinada.', versao = versao + 1
WHERE titulo COLLATE utf8mb4_bin = 'Orientação para primeiro emprego formal'
  AND descricao COLLATE utf8mb4_bin = 'Encontro para montar currículo e se preparar para entrevistas de emprego.';
