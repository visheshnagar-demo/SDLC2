FROM maven:3.9.6-eclipse-temurin-21 AS builder
WORKDIR /app
COPY server/pom.xml ./pom.xml
RUN mvn dependency:go-offline -B
COPY server/src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/*.jar app.jar
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar", "--server.port=8080"]
