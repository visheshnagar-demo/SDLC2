# Digital Identity Verification Platform

A comprehensive digital identity verification product enabling customer registration, document OCR extraction, 3D biometric liveness and 1:1 facial matching, compliance officer triage workbench, tamper-evident SHA-256 hash-chained audit trails, and B2B partner integrations.

## Backend (Java 21 / Spring Boot 3.x)

### Prerequisites
- Java 21+ (OpenJDK / Temurin)
- Apache Maven 3.9+
- PostgreSQL 16 (or in-memory H2 database for local development/testing)

### Setup & Build
```bash
cd server
mvn clean install -DskipTests
```

### Running Tests
```bash
cd server
mvn test
```

### Starting the Development Server
```bash
cd server
mvn spring-boot:run
```

The Spring Boot API will start on port `8000`:
- Base API: `http://localhost:8000/api/v1`
- Swagger UI / OpenAPI: `http://localhost:8000/swagger-ui.html`
- OpenAPI Specification: `http://localhost:8000/api-docs`
- H2 Console (in-memory mode): `http://localhost:8000/h2-console`

## Full-Stack Local Development

### 1. Environment Configuration
Copy environment variables from `.env.example`:
```bash
cp server/.env.example server/.env
```

### 2. Start the Backend (Terminal 1)
```bash
cd server
mvn spring-boot:run
```
Backend API: `http://localhost:8000` | Swagger UI: `http://localhost:8000/swagger-ui.html`

### 3. Start the Frontend (Terminal 2)
```bash
cd client
npm install
npm run dev
```
Frontend Web App: `http://localhost:5173`

The frontend communicates with the backend via `VITE_API_BASE_URL=http://localhost:8000`.

### 4. Seeded Test Credentials
The backend seeds ready-to-use accounts on startup with all activation gates set:
- **Customer User**: `test@example.com` / `testpassword` (Role: `CUSTOMER`)
- **Compliance Officer**: `officer@example.com` / `officerpassword` (Role: `COMPLIANCE_OFFICER`)
- **Administrator**: `admin@example.com` / `adminpassword` (Role: `ADMIN`)

### Port Reference
| Service | Port | URL |
|---|---|---|
| Backend API | 8000 | http://localhost:8000/api/v1 |
| Frontend Client | 5173 | http://localhost:5173 |
| Swagger Docs | 8000 | http://localhost:8000/swagger-ui.html |
