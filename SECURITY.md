# Gajendra Vilas — Security Architecture & Production Checklist

## Implemented Security Controls

- **Authentication:** Short-lived JWT access tokens (15 min) + opaque SHA-256 hashed rotating refresh tokens with token-family revocation on reuse detection.
- **Password Security:** BCrypt hashing (strength 12), account lockout after 5 consecutive failed logins (15-minute cooldown), expiring single-use password reset tokens.
- **Authorization (RBAC):** Server-side `@PreAuthorize` and URL-level rules enforcing `SUPER_ADMIN`, `ADMIN`, `STORE_MANAGER`, `INVENTORY_MANAGER`, `ORDER_MANAGER`, and `CUSTOMER` on every protected endpoint. Angular guards are strictly UX conveniences.
- **Payment Integrity:** All cart totals, taxes, discounts, and delivery fees are computed exclusively server-side. Razorpay checkout signatures and webhook payloads are verified using constant-time HMAC-SHA256 comparison. Duplicate webhooks are blocked via unique `gateway_event_id`. No card numbers or CVVs ever touch our backend.
- **Abuse & Transport Protection:** Per-IP rate limiting (stricter on `/api/v1/auth/**`), strict CORS origin allowlist, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and HSTS on Nginx/Amplify.
- **Database & Audit:** Parameterized JPA/JPQL queries (SQL injection prevention), pessimistic inventory row locking, Flyway-only schema migrations (`ddl-auto=validate`), and persistent `audit_logs` for auth, order, inventory, and admin actions.

## Pre-Production Security Checklist

- [ ] Replace `APP_JWT_SECRET` with a 64+ byte random Base64 key stored outside Git.
- [ ] Replace `APP_BOOTSTRAP_ADMIN_PASSWORD` and rotate super-admin credentials after first login.
- [ ] Set `SPRING_PROFILES_ACTIVE=prod` (disables Swagger UI and verbose logs).
- [ ] Switch Razorpay keys from `rzp_test_*` to `rzp_live_*` and verify webhook secret.
- [ ] Confirm PostgreSQL port `5432` is NOT publicly exposed in EC2 Security Group.
- [ ] Confirm HTTPS/TLS 1.2+ certificate is active on both `gajendravilas.com` and `api.gajendravilas.com`.
- [ ] Enable automated daily encrypted backups to S3 (`AWS_BACKUP_BUCKET`).
