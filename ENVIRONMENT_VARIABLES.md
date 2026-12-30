# Gajendra Vilas — Environment Variables & Business Configuration Inputs

See [`.env.example`](.env.example) for the complete template.

## Required Production Secrets (Never Commit to Git)

| Variable | Purpose |
|---|---|
| `POSTGRES_PASSWORD` / `SPRING_DATASOURCE_PASSWORD` | Strong PostgreSQL database password |
| `APP_JWT_SECRET` | Base64-encoded 64+ byte HMAC signing key for JWTs |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Live Razorpay API & webhook signing credentials |
| `APP_BOOTSTRAP_ADMIN_EMAIL`, `APP_BOOTSTRAP_ADMIN_PASSWORD` | Initial Super Admin login credentials |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP server credentials for order confirmation emails |
| `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | S3 bucket for product image uploads |
| `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` | Meta WhatsApp Business Cloud API credentials (optional) |

## Business Inputs Configurable in `/admin`

Because `https://store.gajendravilas.com/` was offline (OwnCart unavailable screen) during development, initial pilot prices, weight variants, stock quantities, delivery fees, and coupon values were seeded as configurable defaults in `V2__seed_brand_defaults.sql`. Before going live, store administrators should review and update in `/admin`:
1. **Products & Variants (`/admin` → Products):** Exact retail prices, MRP, GST %, ingredients, allergens, and shelf-life for every SKU.
2. **Inventory (`/admin` → Inventory):** Actual daily opening stock and low-stock alert thresholds.
3. **Delivery Zones (`/admin` → Stores & Delivery):** Exact serviceable pincodes, minimum order values, delivery fees, free-delivery thresholds, and COD availability.
4. **Settings (`/admin` → Content & Settings):** Announcement bar copy, COD toggle, promotional coupon code, and policy text.
