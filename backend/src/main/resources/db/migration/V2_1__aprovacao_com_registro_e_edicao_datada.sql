-- Fatia 2 (docs/04-uml/er.md): aprovacao com registro para auditoria e edicao datada do perfil.
-- So estrutura nova: nenhum UPDATE nem DELETE; os registros antigos ficam com as colunas novas nulas.

-- versao: controle de concorrencia do perfil; editado_em: nula ate a primeira edicao (RS-48).
ALTER TABLE organizacao
    ADD COLUMN versao      BIGINT   NOT NULL DEFAULT 0,
    ADD COLUMN editado_em  DATETIME NULL;

-- observacao: so na aprovacao. nome..link: copia dos dados analisados (RS-15), nulos no registro antigo.
ALTER TABLE decisao_organizacao
    ADD COLUMN observacao VARCHAR(500)  NULL,
    ADD COLUMN nome       VARCHAR(120)  NULL,
    ADD COLUMN descricao  VARCHAR(1000) NULL,
    ADD COLUMN cidade     VARCHAR(80)   NULL,
    ADD COLUMN uf         CHAR(2)       NULL,
    ADD COLUMN link       VARCHAR(255)  NULL;

-- Conferencias marcadas em cada aprovacao; so recebe insercoes. Sem cascata, como as demais.
CREATE TABLE decisao_conferencia (
    decisao_id  BIGINT      NOT NULL,
    conferencia VARCHAR(40) NOT NULL,
    CONSTRAINT pk_decisao_conferencia PRIMARY KEY (decisao_id, conferencia),
    CONSTRAINT fk_decisao_conferencia_decisao FOREIGN KEY (decisao_id) REFERENCES decisao_organizacao (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
