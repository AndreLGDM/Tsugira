# ADR-003 — Java no nível de linguagem 21

**Situação:** confirmada pelo usuário na Fase 0 (2026-12-01).

**Contexto.** A especificação pede uma versão LTS do Java (mínimo 17, de preferência 21). A
máquina de desenvolvimento tem o JDK 23, que não é LTS, e o curso usou Spring Boot.

**Decisão.** O projeto compila com nível de linguagem 21 (`java.version` 21 no `pom.xml`). O
JDK 23 local compila para esse nível; o CI usa o JDK 21 (Temurin). Nenhum JDK novo é instalado.

**Alternativas.** Instalar o JDK 21 localmente: funciona, mas é uma instalação global a mais, sem
ganho. Usar os recursos do Java 23: prenderia o projeto a uma versão sem suporte de longo prazo.

**Consequência.** O código só usa o que existe no Java 21, e o CI, por rodar no JDK 21, acusa
qualquer uso de API mais nova. Quem clonar o repositório precisa do JDK 21 ou superior.
