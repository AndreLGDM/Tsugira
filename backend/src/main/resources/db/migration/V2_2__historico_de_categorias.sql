-- Fatia 3 (docs/04-uml/er.md): historico das decisoes do ADMIN sobre as categorias (RF-09 / CA-10, RS-49).
-- Em decisao_categoria so ha estrutura nova: nenhum INSERT, UPDATE nem DELETE; as seis categorias da V2 ficam sem registro.

-- So recebe insercoes. categoria_id e o numero copiado, SEM chave estrangeira de proposito:
-- remover a categoria apaga a linha dela e os registros, inclusive o REMOVIDA, continuam guardados.
-- nome_anterior (nula em CRIADA) e nome_novo (nula em REMOVIDA) copiam categoria.nome; motivo e nulo em CRIADA.
CREATE TABLE decisao_categoria (
    id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    categoria_id   BIGINT       NOT NULL,
    acao           VARCHAR(20)  NOT NULL,
    nome_anterior  VARCHAR(60)  NULL,
    nome_novo      VARCHAR(60)  NULL,
    motivo         VARCHAR(500) NULL,
    autor_id       BIGINT       NOT NULL,
    decidido_em    DATETIME     NOT NULL,
    CONSTRAINT fk_decisao_categoria_autor FOREIGN KEY (autor_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- RF-09 / CA-19: chave de unicidade do nome (so letras, sem acento, em minusculas), calculada por CategoriaService.chaveDe.
ALTER TABLE categoria ADD COLUMN chave VARCHAR(180) NULL;
-- As seis categorias da V2, com a chave literal: o SQL nao reproduz a decomposicao NFD do Java.
UPDATE categoria SET chave = 'documentacaoecidadania'   WHERE nome = 'Documentação e cidadania';
UPDATE categoria SET chave = 'orientacaojuridica'       WHERE nome = 'Orientação jurídica';
UPDATE categoria SET chave = 'qualificacaoprofissional' WHERE nome = 'Qualificação profissional';
UPDATE categoria SET chave = 'inclusaodigital'          WHERE nome = 'Inclusão digital';
UPDATE categoria SET chave = 'empreendedorismo'         WHERE nome = 'Empreendedorismo';
UPDATE categoria SET chave = 'empregoerenda'            WHERE nome = 'Emprego e renda';
ALTER TABLE categoria MODIFY COLUMN chave VARCHAR(180) NOT NULL, ADD CONSTRAINT uk_categoria_chave UNIQUE (chave);
