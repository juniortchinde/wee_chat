# weeChat Project
This project is a real-time chat application built with a Spring Boot backend and an Angular frontend. It uses Keycloak for authentication and PostgreSQL for the database.

## Prerequisites

Before you begin, ensure you have the following installed:
- [Java 17](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html)
- [Node.js](https://nodejs.org/) (LTS version recommended)
- [Docker](https://www.docker.com/get-started) and [Docker Compose](https://docs.docker.com/compose/install/)

## Project Structure

- `weechat/`: The Spring Boot backend application.
- `weechat_front/`: The Angular frontend application.

---

## Getting Started

Follow these steps to get the application up and running.

### 1. Start Infrastructure Services

The project uses Docker to run PostgreSQL and Keycloak.

1.  Open a terminal and navigate to the backend directory:
    ```sh
    cd weechat
    ```
2.  Start the containers:
    ```sh
    docker-compose up -d
    ```
This will start:
- **PostgreSQL** on port `5432`
- **Keycloak** on port `9090`

### 2. Configure Keycloak

You need to configure Keycloak for the application to work correctly.

1.  Go to the Keycloak admin console: [http://localhost:9090](http://localhost:9090)
2.  Log in with the credentials `admin` / `admin`.
3.  Create a new realm named `weechat`.
4.  Inside the `weechat` realm, you will need to configure a client for the Angular application, roles, and users.

> **Note:** A detailed Keycloak setup guide is not included. You will need to create a client (e.g., `weechat-front`), set its valid redirect URIs (e.g., `http://localhost:4200/*`), and create users.

### 3. Run the Backend

1.  In a new terminal, navigate to the backend directory:
    ```sh
    cd weechat
    ```
2.  Run the Spring Boot application using the Maven wrapper:
    ```sh
    # For Linux/macOS
    ./mvnw spring-boot:run

    # For Windows
    mvnw.cmd spring-boot:run
    ```
The backend API will be running on [http://localhost:8080](http://localhost:8080).

### 4. Run the Frontend

1.  In a new terminal, navigate to the frontend directory:
    ```sh
    cd weechat_front
    ```
2.  Install the dependencies:
    ```sh
    npm install
    ```
3.  Start the Angular development server:
    ```sh
    npm start
    ```
The frontend application will be accessible at [http://localhost:4200](http://localhost:4200).

---

## Accessing the Application

- **Frontend:** [http://localhost:4200](http://localhost:4200)
- **Backend API:** [http://localhost:8080](http://localhost:8080)
- **Keycloak Admin:** [http://localhost:9090](http://localhost:9090)