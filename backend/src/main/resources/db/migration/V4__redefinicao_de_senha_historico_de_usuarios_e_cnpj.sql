-- Fatia 6 (docs/04-uml/er.md): redefinicao de senha, historico de desativacao de usuarios e CNPJ da organizacao.
-- So estrutura nova: nenhum INSERT, UPDATE nem DELETE; as linhas que ja existem ficam com as colunas novas nulas.

-- RS-40: corte de sessoes. Nula ate a primeira troca ou redefinicao; DATETIME sem fracao (o iat do token e em segundos).
ALTER TABLE usuario ADD COLUMN senha_alterada_em DATETIME NULL;

-- RS-37: so o hash SHA-256 (hexadecimal) do token; o token em claro nunca e gravado.
-- Um pedido por conta: o pedido novo substitui o anterior. Excluir a conta apaga a linha pelo service.
CREATE TABLE redefinicao_senha (
    id          BIGINT   NOT NULL AUTO_INCREMENT PRIMARY KEY,
    usuario_id  BIGINT   NOT NULL,
    token_hash  CHAR(64) NOT NULL,
    vence_em    DATETIME NOT NULL,
    CONSTRAINT uk_redefinicao_senha_usuario UNIQUE (usuario_id),
    CONSTRAINT uk_redefinicao_senha_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_redefinicao_senha_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- RS-51: so recebe insercoes. usuario_id e autor_id sao numeros copiados, SEM chave estrangeira de proposito (SG-6):
-- a conta reativada pode se excluir (RF-27) e o registro nao pode impedir a exclusao nem ser apagado por ela.
-- motivo e nulo em REATIVAR. Nome e e-mail nunca sao copiados (RS-32).
CREATE TABLE decisao_usuario (
    id           BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
    usuario_id   BIGINT       NOT NULL,
    acao         VARCHAR(20)  NOT NULL,
    autor_id     BIGINT       NOT NULL,
    decidido_em  DATETIME     NOT NULL,
    motivo       VARCHAR(500) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- RS-52: CNPJ opcional, ja normalizado pela aplicacao. SEM indice unico de proposito: repetido e aceito,
-- para nao revelar quais numeros estao na base; a unicidade entre organizacoes com selo e conferida na aprovacao.
ALTER TABLE organizacao ADD COLUMN cnpj CHAR(14) NULL;

-- Copia do CNPJ no momento da decisao: nula sem CNPJ e nas decisoes anteriores a V4 (nenhuma aprovacao anterior da selo).
ALTER TABLE decisao_organizacao ADD COLUMN cnpj CHAR(14) NULL;
