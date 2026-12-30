# Gajendra Vilas — PostgreSQL Database Design

## 1. Design Principles

- **PostgreSQL 16+** normalized relational schema managed exclusively via **Flyway** (`backend/src/main/resources/db/migration/`).
- `spring.jpa.hibernate.ddl-auto=validate` in production (never auto-create schema in production).
- **UUID** primary keys (`UUID`) for all core domain entities.
- **Decimal (`NUMERIC(12,2)`)** columns for all monetary amounts — never floating point.
- **Audit timestamps** (`created_at`, `updated_at`) and **soft delete** (`deleted_at` / `is_active`) where appropriate.
- **Concurrency safety**: Pessimistic row-level locking on `inventory` during order placement and cancellation; unique constraints on `payment_webhook_events.gateway_event_id` and `orders.idempotency_key` to prevent duplicate orders and duplicate webhook processing.

## 2. Entity-Relationship Overview (34 Tables)

| # | Table | Purpose |
|---|---|---|
| 1 | `users` | Authentication identities, BCrypt password hash, lockout tracking |
| 2 | `roles` | RBAC roles (`SUPER_ADMIN`, `ADMIN`, `STORE_MANAGER`, `INVENTORY_MANAGER`, `ORDER_MANAGER`, `CUSTOMER`) |
| 3 | `user_roles` | Many-to-many join between `users` and `roles` |
| 4 | `refresh_tokens` | Rotating hashed refresh tokens with family revocation |
| 5 | `password_reset_tokens` | Expiring single-use password reset tokens |
| 6 | `customer_profiles` | Customer contact info, loyalty/segment tags, notification prefs |
| 7 | `customer_addresses` | Saved delivery addresses with pincode & default flag |
| 8 | `stores` | Virudhunagar store branches, hours, pickup/delivery flags |
| 9 | `categories` | Hierarchical product categories with active toggle & sort order |
| 10 | `products` | Products with description, allergens, shelf-life, storage, featured/best-seller flags |
| 11 | `product_images` | Ordered gallery images per product (S3/CDN URLs) |
| 12 | `product_variants` | Weight/pack options (e.g., `250g`, `500g`, `1kg`), SKU, MRP, selling price, tax rate |
| 13 | `ingredients` | Normalized master ingredient catalog |
| 14 | `product_ingredients` | Product-to-ingredient mapping with optional allergen flag |
| 15 | `inventory` | Variant-level stock quantity, reserved quantity, low-stock threshold |
| 16 | `stock_movements` | Immutable ledger of every stock addition, deduction, adjustment, and return |
| 17 | `carts` | Persistent customer or guest carts |
| 18 | `cart_items` | Selected product variants and quantities in cart |
| 19 | `wishlists` | Customer wishlists |
| 20 | `wishlist_items` | Saved products per wishlist |
| 21 | `orders` | Order header, totals snapshot, delivery/pickup info, status, idempotency key |
| 22 | `order_items` | Immutable snapshot of product name, variant weight, SKU, unit price, tax |
| 23 | `order_status_history` | Complete timeline of order status transitions with actor & notes |
| 24 | `payments` | Payment records, gateway order/payment IDs, verification status |
| 25 | `payment_webhook_events` | Idempotent raw webhook event log with signature verification flag |
| 26 | `refunds` | Partial/full refund tracking linked to orders and payments |
| 27 | `coupons` | Configurable fixed/percentage coupons, caps, limits, validity windows |
| 28 | `coupon_redemptions` | Audit trail of coupon usage per order & customer |
| 29 | `delivery_slots` | Configurable time slots, cutoff hours, max orders per slot |
| 30 | `delivery_zones` | Pincode serviceability, min order value, delivery fee, free-delivery threshold |
| 31 | `product_reviews` | Customer ratings & reviews with moderation approval |
| 32 | `notifications` | Email/WhatsApp/in-app customer & admin notifications |
| 33 | `newsletter_subscribers` | Email newsletter subscriptions |
| 34 | `homepage_banners` | CMS-managed hero slides and promotional banners |
| 35 | `audit_logs` | Security and admin action audit trail |
| 36 | `application_settings` | Key-value configurable business settings (COD toggle, WhatsApp, tax defaults, policies) |

## 3. Indexing Strategy

- Unique indexes on `users(email)`, `products(slug)`, `product_variants(sku)`, `orders(order_number)`, `orders(idempotency_key)`, `coupons(code)`, `payment_webhook_events(gateway_event_id)`.
- Composite indexes on `products(category_id, is_active, deleted_at)`, `orders(user_id, created_at DESC)`, `orders(status, created_at DESC)`, `stock_movements(inventory_id, created_at DESC)`, `delivery_zones(pincode, is_active)`.
