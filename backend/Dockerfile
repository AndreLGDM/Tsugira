# RS-53: imagem da API em dois estágios; o contexto de build é backend/ (docker build -t tsugira-api backend).
# Nenhum segredo entra aqui: tudo vem do ambiente do serviço (RS-27), e o perfil dev nunca é ativado (ADR-041).
FROM maven:3.9.11-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21.0.13.1_2-jre
RUN groupadd --system tsugira && useradd --system --gid tsugira --no-create-home tsugira
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
USER tsugira
EXPOSE 8080
# 60% do limite do contêiner para o heap; o fuso é só o da hora do log (as datas da aplicação vêm do Clock)
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-Duser.timezone=America/Sao_Paulo", "-jar", "app.jar"]
