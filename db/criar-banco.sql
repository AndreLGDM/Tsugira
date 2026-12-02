-- Cria os bancos do projeto Tsugira e o usuário da aplicação. Requer MySQL 8.0.18 ou superior.
--
-- Quem executa é VOCÊ, uma única vez, como administrador do MySQL, na raiz do repositório:
--
--     mysql -u root -p -e "source db/criar-banco.sql"
--
-- O MySQL pede a senha de root no terminal. Ela não é gravada em nenhum arquivo do projeto, e a
-- aplicação nunca conecta como root.
--
-- A senha do usuário da aplicação é gerada pelo próprio MySQL e aparece UMA VEZ no resultado do
-- comando, na coluna "generated password". Copie-a para DB_PASSWORD no arquivo .env (que não vai
-- para o git). Este script não contém senha nenhuma.
--
-- Rodar de novo é seguro: nada é apagado, e se o usuário já existir a senha dele não muda (por
-- isso nenhuma senha nova aparece). Para gerar outra senha:
--
--     ALTER USER 'tsugira_app'@'localhost' IDENTIFIED BY RANDOM PASSWORD;

CREATE DATABASE IF NOT EXISTS tsugira_dev  CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS tsugira_test CHARACTER SET utf8mb4;

-- Só aceita conexão vinda da própria máquina.
CREATE USER IF NOT EXISTS 'tsugira_app'@'localhost' IDENTIFIED BY RANDOM PASSWORD;

-- Privilégio mínimo: só estes dois schemas, e só o que a aplicação (ler e gravar dados) e o
-- Flyway (criar, alterar e recriar tabelas) precisam. Sem GRANT OPTION e sem nenhum privilégio
-- global: este usuário não enxerga outros bancos nem administra o servidor.
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES
    ON tsugira_dev.*  TO 'tsugira_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES
    ON tsugira_test.* TO 'tsugira_app'@'localhost';

SHOW GRANTS FOR 'tsugira_app'@'localhost';
