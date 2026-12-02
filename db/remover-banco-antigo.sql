-- Remove os bancos e o usuário do nome antigo do projeto ("Ponte"), substituídos pelos do Tsugira
-- (ADR-028). Apaga dados: rode só DEPOIS de db/criar-banco.sql e de trocar o .env para tsugira_*.
--
-- Quem executa é VOCÊ, uma única vez, como administrador do MySQL, na raiz do repositório:
--
--     mysql -u root -p -e "source db/remover-banco-antigo.sql"
--
-- Rodar de novo é seguro: o que já não existe é ignorado.

DROP DATABASE IF EXISTS ponte_dev;
DROP DATABASE IF EXISTS ponte_test;
DROP USER IF EXISTS 'ponte_app'@'localhost';

SHOW DATABASES LIKE 'ponte%';
