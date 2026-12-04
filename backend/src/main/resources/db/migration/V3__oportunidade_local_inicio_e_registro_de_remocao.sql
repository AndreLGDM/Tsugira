-- Fatia 4 (docs/04-uml/er.md, ADR-038): campos da oportunidade, chave do titulo e registro das remocoes.
-- Nenhum INSERT, UPDATE nem DELETE: a tabela oportunidade nao tem linhas antes da fatia 4 (nenhum endpoint as cria),
-- entao as colunas NOT NULL novas nascem sem valor padrao. Se houver linha, esta migracao falha de proposito.

-- chave_titulo: letras e numeros do titulo, sem acento, em minusculas (TextoNormalizado.chaveDeComparacao);
-- 360 = 3 x titulo, porque a decomposicao NFD pode alongar letras como as do hangul.
-- chave_ativa: coluna gerada, nula na oportunidade removida; o indice unico aceita varios nulos,
-- entao a removida nao conta e remover libera o titulo (RF-11 / CA-13, RS-16, RS-23). Nao e mapeada na entidade.
ALTER TABLE oportunidade
    ADD COLUMN local        VARCHAR(200) NULL,
    ADD COLUMN inicio       DATETIME     NOT NULL,
    ADD COLUMN criada_em    DATETIME     NOT NULL,
    ADD COLUMN editada_em   DATETIME     NULL,
    ADD COLUMN chave_titulo VARCHAR(360) NOT NULL,
    ADD COLUMN chave_ativa  VARCHAR(360) GENERATED ALWAYS AS (IF(removida, NULL, chave_titulo)) VIRTUAL,
    ADD CONSTRAINT uk_oportunidade_organizacao_chave_ativa UNIQUE (organizacao_id, chave_ativa),
    -- ordem de "Minhas oportunidades" (RF-12): da organizacao, pela data de criacao
    ADD INDEX idx_oportunidade_organizacao_criada_em (organizacao_id, criada_em);

-- So recebe insercoes. autor_id e o numero copiado, SEM chave estrangeira de proposito: a responsavel pode
-- excluir a propria conta (RF-27) e o registro nao pode impedir isso nem ser apagado por ela (RS-50).
-- titulo copia oportunidade.titulo; motivo e obrigatorio quando autor_perfil e ADMIN e nulo quando e a dona.
CREATE TABLE decisao_oportunidade (
    id              BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    oportunidade_id BIGINT       NOT NULL,
    acao            VARCHAR(20)  NOT NULL,
    autor_id        BIGINT       NOT NULL,
    autor_perfil    VARCHAR(20)  NOT NULL,
    decidido_em     DATETIME     NOT NULL,
    titulo          VARCHAR(120) NOT NULL,
    motivo          VARCHAR(500) NULL,
    CONSTRAINT fk_decisao_oportunidade_oportunidade FOREIGN KEY (oportunidade_id) REFERENCES oportunidade (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
