# Multi-stage Dockerfile for Spring Boot 3 / Java 21 (repo-root build context)
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app
COPY server/pom.xml ./pom.xml
RUN mvn dependency:go-offline -B
COPY server/src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["sh", "-c", "java -jar app.jar --server.port=${PORT:-8080}"]
