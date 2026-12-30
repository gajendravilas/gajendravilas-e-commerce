# Gajendra Vilas — Deployment, Backup & AWS Cost Guide

## 1. Recommended Production Topology

1. **Angular 21 Storefront & Admin (`gajendravilas.com`):** Hosted on **AWS Amplify** using [`infra/amplify.yml`](infra/amplify.yml). Automatic HTTPS, CloudFront CDN, and SPA rewrite rule (`/<*> -> /index.html`).
2. **Spring Boot 3.4 API (`api.gajendravilas.com`):** Hosted on **AWS EC2 (t3.small or t3.medium, Ubuntu 24.04 LTS)** via Docker + Nginx reverse proxy ([`infra/nginx/gajendravilas.conf`](infra/nginx/gajendravilas.conf)) with Let's Encrypt TLS (`certbot`).
3. **PostgreSQL 16+ Database:**
   - **Pilot Phase:** Persistent Docker volume (`gv_pgdata`) bound strictly to internal Docker network (NEVER expose port `5432` publicly).
   - **Growth Phase:** Migrate seamlessly to **Amazon RDS for PostgreSQL** (`db.t4g.micro` / `db.t4g.small`, Multi-AZ when revenue warrants) by updating `SPRING_DATASOURCE_URL`.
4. **Product & Store Media:** **Amazon S3** bucket (`ap-south-1` Mumbai) fronted by CloudFront.

## 2. Estimated Monthly AWS Costs (ap-south-1 Mumbai)

> **Important:** AWS services are not permanently free. Free-tier credits apply only to eligible new AWS accounts for 12 months.

| Resource | Pilot Tier (Monthly Est.) | Managed Production Tier (Monthly Est.) |
|---|---|---|
| AWS Amplify (Angular build + CDN) | ~\$1 – \$5 | ~\$5 – \$15 |
| AWS EC2 (`t3.small` Pilot / `t3.medium` Prod) | ~\$15 – \$18 | ~\$32 – \$36 |
| PostgreSQL (Docker on EC2 vs RDS `db.t4g.small`) | \$0 (on EC2 EBS) | ~\$28 – \$35 (Single-AZ) |
| Amazon S3 + CloudFront (20 GB media) | ~\$1 – \$3 | ~\$3 – \$8 |
| Route 53 Hosted Zone + DNS | ~\$0.50 | ~\$0.50 |
| **Estimated Total** | **~\$18 – \$27 / mo** | **~\$68 – \$95 / mo** |

## 3. Database Backup & Restore

- **Automated Daily Backup (cron at 2:00 AM IST):**
  ```bash
  0 2 * * * /opt/gajendravilas/infra/scripts/backup-db.sh /var/backups/gajendravilas
  ```
- **Restore from Backup:**
  ```bash
  ./infra/scripts/restore-db.sh /var/backups/gajendravilas/gv_gajendravilas_db_YYYYMMDD_HHMMSS.sql.gz
  ```

## 4. Production Launch Steps

1. Provision EC2 in `ap-south-1` with Security Group allowing ONLY ports `80`, `443` (public) and `22` (restricted to admin IP).
2. Configure `.env` with strong generated secrets (`APP_JWT_SECRET`, `POSTGRES_PASSWORD`, live Razorpay keys, SMTP credentials).
3. Run `docker compose up -d postgres backend` and verify `curl https://api.gajendravilas.com/actuator/health`.
4. Connect GitHub repo to AWS Amplify pointing to `infra/amplify.yml`, map custom domain `gajendravilas.com` & `www.gajendravilas.com`.
5. Configure Razorpay Dashboard webhook URL: `https://api.gajendravilas.com/api/v1/payments/webhook/razorpay` for `payment.captured`, `payment.failed`, `order.paid`, and `refund.processed`.
