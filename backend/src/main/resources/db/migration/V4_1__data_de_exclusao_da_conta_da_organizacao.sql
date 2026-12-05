-- Fatia 6 (docs/04-uml/er.md): data em que a conta do responsavel pela organizacao foi excluida.
-- So estrutura nova: nenhum INSERT, UPDATE nem DELETE; as linhas que ja existem ficam com a coluna nula.

-- Nula enquanto a conta existe; DATETIME sem fracao, como as demais datas. Sem indice: nao e filtro de busca.
ALTER TABLE organizacao ADD COLUMN conta_excluida_em DATETIME NULL;
