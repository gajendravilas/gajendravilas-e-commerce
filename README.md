# Gajendra Vilas – Raja Sweets & Snacks E-Commerce Platform

Production-ready full-stack e-commerce platform for **Gajendra Vilas – Raja Sweets & Snacks** (Virudhunagar, Tamil Nadu, established 1978).

## Technology Stack

- **Frontend:** Angular 21 (Standalone Components, TypeScript Strict Mode, Signals, Reactive/Template Forms, SCSS Design System, Lazy-Loaded Storefront & `/admin` Dashboard)
- **Backend:** Java 21 LTS, Spring Boot 3.4.3, Spring Security 6, Spring Data JPA, Hibernate, JWT + Refresh Token Rotation, BCrypt (cost 12), Bean Validation, Spring Actuator, Swagger/OpenAPI 3, Flyway Migrations
- **Database:** PostgreSQL 16+ (36 normalized tables, UUID primary keys, decimal monetary columns, pessimistic inventory locking)
- **Payments:** Razorpay Checkout with server-side order creation, HMAC-SHA256 checkout & webhook signature verification, idempotent webhook processing, and admin-initiated refunds
- **DevOps:** Docker, Docker Compose, Nginx Reverse Proxy, AWS Amplify (Angular), AWS EC2 (Spring Boot), AWS S3 (media), GitHub Actions CI/CD

## Quick Start (Docker Compose)

```bash
cp .env.example .env
docker compose up --build
```

- **Customer Storefront:** `http://localhost:4200`
- **Admin Dashboard:** `http://localhost:4200/admin` (Initial bootstrap admin: `admin@gajendravilas.com` / `ChangeMe@GV1978!` — override via env vars in production)
- **Backend API & Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **Health Check:** `http://localhost:8080/actuator/health`

## Local Development

### Backend (Java 21 + Maven)
```bash
cd backend
mvn test
mvn spring-boot:run
```

### Frontend (Node 22+ + Angular 21)
```bash
cd frontend
npm install
npm start
```

## Documentation Index

- [ARCHITECTURE.md](ARCHITECTURE.md) — System design & visual design system
- [DATABASE_DESIGN.md](DATABASE_DESIGN.md) — 36-table PostgreSQL relational schema & indexing
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md) — REST API reference & OpenAPI/Swagger endpoints
- [DEPLOYMENT.md](DEPLOYMENT.md) — AWS Amplify, EC2, PostgreSQL/RDS, S3, cost estimates & backup/restore
- [SECURITY.md](SECURITY.md) — Production security architecture & pre-launch checklist
- [TESTING.md](TESTING.md) — Backend, Frontend, and Playwright E2E test execution guide
- [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md) — Required environment variables & business inputs
