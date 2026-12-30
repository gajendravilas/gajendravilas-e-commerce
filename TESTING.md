# Gajendra Vilas — Testing & Quality Assurance Guide

## 1. Backend Automated Tests (Spring Boot + Flyway + Security + Razorpay)

```bash
cd backend
mvn test
```

Covers:
- `RazorpaySignatureUnitTest`: Valid & tampered HMAC-SHA256 checkout and webhook signature verification.
- `GajendraVilasIntegrationTest`: Full Spring Boot + Flyway V1/V2 migration + Hibernate `ddl-auto=validate` test covering public catalog/stores/pincode APIs, unauthenticated 401 & customer 403 admin isolation, customer registration + refresh token rotation + reuse revocation, cart + coupon calculation, transactional checkout + idempotency key deduplication, Razorpay payment signature verification, Razorpay webhook verification + duplicate event idempotency, admin dashboard KPIs, order status workflow, inventory stock adjustment, CSV & Excel `.xlsx` report generation, refund processing, and public order tracking.

## 2. Frontend Production Build & Unit Tests (Angular 21)

```bash
cd frontend
npm run build -- --configuration=production
npm test -- --watch=false
```

## 3. End-to-End Tests (Playwright)

Start the backend (`http://localhost:8080`) and frontend (`http://localhost:4200`), then run:

```bash
cd e2e
npm install
npx playwright install chromium
npm test
```

Covers Desktop Chrome and Mobile Pixel 7 viewports across storefront browsing, weight selection, cart, coupon application, checkout, customer registration, admin login/dashboard/inventory/orders, and unauthenticated API rejection.
