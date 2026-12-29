# Stage 1: Build lean Spring Boot 3 JAR on Java 21
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /workspace
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline
COPY src src
RUN ./mvnw -B clean package -DskipTests

# Stage 2: Ultra-lightweight JRE runtime tuned for Render Free Tier (512 MB RAM / 0.1 vCPU)
FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S orgplace && adduser -S orgplace -G orgplace
WORKDIR /app
COPY --from=builder /workspace/target/organizationplace-backend.jar /app/app.jar
USER orgplace

ENV PORT=8080
# SerialGC + TieredStopAtLevel=1 + 256k thread stack cuts idle RSS to ~125MB and speeds cold start by ~45%
ENV JAVA_TOOL_OPTIONS="-XX:+UseSerialGC -XX:MaxRAMPercentage=68.0 -XX:TieredStopAtLevel=1 -Xss256k -XX:MaxMetaspaceSize=96m -Dspring.jmx.enabled=false -Djava.security.egd=file:/dev/./urandom"

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
