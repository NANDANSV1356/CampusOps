# Stage 1: build and unit-test the Java matching engine with Maven.
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
COPY src ./src
RUN mvn -B clean test package

# Stage 2: serve the portal from Apache Tomcat.
FROM tomcat:10.1-jdk17-temurin
LABEL org.opencontainers.image.title="CampusOps"
LABEL org.opencontainers.image.description="Smart campus lost-and-found portal"
RUN rm -rf /usr/local/tomcat/webapps/ROOT
COPY src/main/webapp/ /usr/local/tomcat/webapps/ROOT/
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD bash -c 'exec 3<>/dev/tcp/127.0.0.1/8080'
CMD ["catalina.sh", "run"]
