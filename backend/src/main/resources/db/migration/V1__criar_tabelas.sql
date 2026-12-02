-- Schema inicial do Tsugira: seis tabelas, conforme docs/04-uml/er.md (o ER e o contrato).
-- Nenhuma chave estrangeira apaga em cascata: a ordem de remocao e decisao do service (UC-08).
-- Sem coluna para dado sensivel (RS-30). Listas de valores sao texto com o nome da enumeracao.

CREATE TABLE usuario (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    nome            VARCHAR(120) NOT NULL,
    -- bin: compara byte a byte; acento e largura cheia nao encontram a conta (RS-04, RS-16).
    email           VARCHAR(254) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    senha           VARCHAR(60)  NOT NULL, -- hash BCrypt, nunca senha em texto (RS-01)
    data_nascimento DATE         NULL,     -- nula so na conta ADMIN (ADR-017)
    perfil          VARCHAR(20)  NOT NULL,
    ativo           BOOLEAN      NOT NULL,
    criado_em       DATETIME     NOT NULL,
    CONSTRAINT pk_usuario PRIMARY KEY (id),
    CONSTRAINT uk_usuario_email UNIQUE (email),
    -- com o agrupamento binario, so minusculas mantem a unicidade sem depender so do codigo
    CONSTRAINT chk_usuario_email_minusculo CHECK (email = LOWER(email))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE organizacao (
    id              BIGINT        NOT NULL AUTO_INCREMENT,
    usuario_id      BIGINT        NULL, -- nula quando o responsavel excluiu a conta (ADR-014)
    nome            VARCHAR(120)  NOT NULL,
    descricao       VARCHAR(1000) NOT NULL,
    cidade          VARCHAR(80)   NOT NULL,
    uf              CHAR(2)       NOT NULL,
    link            VARCHAR(255)  NULL,
    status          VARCHAR(20)   NOT NULL,
    motivo_rejeicao VARCHAR(500)  NULL,
    criado_em       DATETIME      NOT NULL,
    CONSTRAINT pk_organizacao PRIMARY KEY (id),
    -- o MySQL aceita varias linhas com usuario_id nulo
    CONSTRAINT uk_organizacao_usuario UNIQUE (usuario_id),
    CONSTRAINT fk_organizacao_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Historico de aprovacoes e rejeicoes (RS-15): so recebe insercoes.
CREATE TABLE decisao_organizacao (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    organizacao_id  BIGINT       NOT NULL,
    decisao         VARCHAR(20)  NOT NULL,
    motivo          VARCHAR(500) NULL, -- so na rejeicao
    autor_id        BIGINT       NOT NULL,
    decidido_em     DATETIME     NOT NULL,
    CONSTRAINT pk_decisao_organizacao PRIMARY KEY (id),
    CONSTRAINT fk_decisao_organizacao_organizacao FOREIGN KEY (organizacao_id) REFERENCES organizacao (id),
    CONSTRAINT fk_decisao_organizacao_autor FOREIGN KEY (autor_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE categoria (
    id   BIGINT      NOT NULL AUTO_INCREMENT,
    nome VARCHAR(60) NOT NULL,
    CONSTRAINT pk_categoria PRIMARY KEY (id),
    CONSTRAINT uk_categoria_nome UNIQUE (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE oportunidade (
    id                  BIGINT        NOT NULL AUTO_INCREMENT,
    organizacao_id      BIGINT        NOT NULL,
    categoria_id        BIGINT        NOT NULL,
    titulo              VARCHAR(120)  NOT NULL,
    descricao           VARCHAR(2000) NOT NULL,
    publico_prioritario VARCHAR(30)   NOT NULL,
    modalidade          VARCHAR(20)   NOT NULL,
    cidade              VARCHAR(80)   NOT NULL, -- agrupamento padrao ai_ci: "recife" acha "Recife" (RF-15)
    uf                  CHAR(2)       NOT NULL,
    prazo               DATE          NOT NULL,
    vagas               INT           NOT NULL,
    link                VARCHAR(255)  NULL,
    removida            BOOLEAN       NOT NULL,
    CONSTRAINT pk_oportunidade PRIMARY KEY (id),
    CONSTRAINT fk_oportunidade_organizacao FOREIGN KEY (organizacao_id) REFERENCES organizacao (id),
    CONSTRAINT fk_oportunidade_categoria FOREIGN KEY (categoria_id) REFERENCES categoria (id),
    -- filtros da busca publica (RF-15)
    INDEX idx_oportunidade_cidade (cidade),
    INDEX idx_oportunidade_categoria (categoria_id),
    INDEX idx_oportunidade_publico_prioritario (publico_prioritario),
    INDEX idx_oportunidade_prazo (prazo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE inscricao (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    usuario_id      BIGINT       NOT NULL,
    oportunidade_id BIGINT       NOT NULL,
    mensagem        VARCHAR(500) NULL,
    status          VARCHAR(20)  NOT NULL,
    criado_em       DATETIME     NOT NULL,
    CONSTRAINT pk_inscricao PRIMARY KEY (id),
    -- uma inscricao por pessoa em cada oportunidade (RF-19)
    CONSTRAINT uk_inscricao_usuario_oportunidade UNIQUE (usuario_id, oportunidade_id),
    CONSTRAINT fk_inscricao_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_inscricao_oportunidade FOREIGN KEY (oportunidade_id) REFERENCES oportunidade (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
