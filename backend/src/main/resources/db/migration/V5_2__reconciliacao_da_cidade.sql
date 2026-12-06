-- Reconciliacao da cidade dos dados antigos (RS-57, RS-16, ADR-045, IB-9). So UPDATE, em arquivo proprio para o teste
-- rodar este mesmo SQL sobre linhas preparadas. Idempotente: so mexe em linha com codigo_ibge nulo.
-- Preenche codigo_ibge e troca cidade pelo nome oficial SO quando a UF e igual e o nome casa, pela igualdade do proprio
-- banco (agrupamento ai_ci: ignora acento e maiuscula), com UM unico municipio da UF. O que nao casa fica como esta.
-- Nao toca editado_em, editada_em, versao nem decisao_organizacao; as colunas nao tem ON UPDATE CURRENT_TIMESTAMP.

UPDATE organizacao o
    JOIN municipio m ON m.uf = o.uf AND m.nome = o.cidade
SET o.codigo_ibge = m.codigo,
    o.cidade      = m.nome
WHERE o.codigo_ibge IS NULL
  AND o.cidade IS NOT NULL
  AND (SELECT COUNT(*) FROM municipio m2 WHERE m2.uf = o.uf AND m2.nome = o.cidade) = 1;

UPDATE oportunidade o
    JOIN municipio m ON m.uf = o.uf AND m.nome = o.cidade
SET o.codigo_ibge = m.codigo,
    o.cidade      = m.nome
WHERE o.codigo_ibge IS NULL
  AND o.cidade IS NOT NULL
  AND (SELECT COUNT(*) FROM municipio m2 WHERE m2.uf = o.uf AND m2.nome = o.cidade) = 1;
