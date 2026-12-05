-- Publicacao de teste (docs/04-uml/er.md, UC-33): o ADMIN unico criado na inicializacao e as decisoes
-- tomadas pelo sistema (RS-51, RS-55) nao tem usuario autor. autor_id nulo = "sistema".
-- Continua sem chave estrangeira, como em V4 (SG-6). Nenhum INSERT, UPDATE nem DELETE.
ALTER TABLE decisao_usuario MODIFY COLUMN autor_id BIGINT NULL;
