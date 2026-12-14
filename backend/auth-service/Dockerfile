FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY pom.xml .

RUN mvn dependency:go-offline -B

COPY src ./src

RUN mvn clean package -DskipTests -B


FROM eclipse-temurin:21-jre

WORKDIR /app

RUN groupadd --system medicalfield \
    && useradd --system \
       --gid medicalfield \
       --create-home medicalfield

COPY --from=build --chown=medicalfield:medicalfield \
    /app/target/*.jar /app/app.jar

ENV SERVER_ADDRESS=0.0.0.0
ENV SERVER_PORT=8081

USER medicalfield

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
