# ADR-020 — Spring Boot 4.2, com o Jackson 3 e o Flyway que ele gerencia

- **Situação:** Proposto (Fase 4, 2026-12-01); aguarda a aprovação do usuário.
- **Contexto.** A stack pede o "Spring Boot estável atual". Em 2026-12-01 é o 4.2.0, que traz
  Spring Framework 7.1, Spring Security 7.2 e Hibernate 7.4 e troca o Jackson 2 pelo 3. O Flyway
  já tem a série 13, mais nova que a 12.11 que o Boot gerencia.
- **Decisão.** O `spring-boot-starter-parent` 4.2.0 fixa as versões do backend; o `pom.xml` só
  declara versão do que o Boot não gerencia (springdoc 3.2.1 e JaCoCo 0.8.16). O Jackson 3 fica
  com os padrões dele: campo desconhecido no corpo é ignorado, e
  `spring.jackson.use-jackson2-defaults` não é ligado (ADR-015). Flyway 12.11.0, o do Boot.
- **Alternativas.** Boot 3: Jackson 2 e mais exemplos publicados, mas não é a linha atual que a
  stack pede. Flyway 13 por cima do Boot: combinação que o Boot não testou.
- **Consequência.** Os pacotes do Jackson são `tools.jackson.*`, e os starters mudaram de nome
  (`-webmvc`, `-flyway`, `-webmvc-test`): receita do Boot 3 só entra depois de conferida no
  Context7. Lista completa das versões em `05-arquitetura.md`.
