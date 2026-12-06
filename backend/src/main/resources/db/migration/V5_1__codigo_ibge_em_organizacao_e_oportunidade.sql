-- Cidade pela lista do IBGE (RS-57, ADR-045, docs/04-uml/er.md): so estrutura nova, nenhum UPDATE, INSERT nem DELETE.
-- codigo_ibge: nulo enquanto a cidade nao casou com a lista (dado antigo, ver V5_2) ou, na oportunidade ONLINE, quando nao ha cidade.
ALTER TABLE organizacao
    ADD COLUMN codigo_ibge INT NULL,
    ADD INDEX idx_organizacao_codigo_ibge (codigo_ibge),
    ADD CONSTRAINT fk_organizacao_municipio FOREIGN KEY (codigo_ibge) REFERENCES municipio (codigo);

-- cidade passa a nula: a oportunidade ONLINE nao exige cidade (decisao D, RS-16). Tipo e agrupamento (ai_ci) continuam os de V1.
ALTER TABLE oportunidade
    MODIFY COLUMN cidade VARCHAR(80) NULL,
    ADD COLUMN codigo_ibge INT NULL,
    ADD INDEX idx_oportunidade_codigo_ibge (codigo_ibge),
    ADD CONSTRAINT fk_oportunidade_municipio FOREIGN KEY (codigo_ibge) REFERENCES municipio (codigo);
