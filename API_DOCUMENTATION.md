# Gajendra Vilas — REST API Documentation

Interactive Swagger UI is available in non-production environments at `/swagger-ui.html` and OpenAPI JSON at `/api-docs`.
All responses follow the standard envelope:
```json
{ "success": true, "message": "...", "data": {}, "timestamp": "..." }
```

## 1. Authentication (`/api/v1/auth`)
- `POST /register` — Register customer (`CUSTOMER` role), returns JWT access + refresh token
- `POST /login` — Authenticate with lockout protection (5 failed attempts → 15 min lock)
- `POST /refresh` — Rotate refresh token (revokes entire token family on reuse)
- `POST /logout` — Revoke refresh token family
- `POST /forgot-password` — Issue expiring 30-min reset token
- `POST /reset-password` — Update password & revoke active sessions
- `GET /me` — Current authenticated user summary

## 2. Public Storefront (`/api/v1`)
- `GET /categories` — Active storefront categories
- `GET /products` — Search, filter (`category`, `search`, `bestSeller`, `featured`, `festivalSpecial`, `giftHamper`, `minPrice`, `maxPrice`, `sort`, `page`, `size`)
- `GET /products/{slug}` — Full product details, weight variants, stock, ingredients, shelf-life
- `GET /products/{slug}/related` — Related products
- `GET /products/{productId}/reviews` — Approved product reviews
- `GET /stores` — Active Virudhunagar store locations
- `GET /delivery/check?pincode=626001` — Serviceability, fees, free-delivery threshold, same-day flag
- `GET /delivery/slots` — Active delivery/pickup slots
- `GET /content/banners` — CMS hero & featured banners
- `GET /content/settings` — Public brand & checkout settings
- `POST /content/newsletter` — Newsletter subscription

## 3. Cart, Checkout, Payments & Orders (`/api/v1`)
- `GET /cart`, `POST /cart/items`, `PUT /cart/items/{itemId}`, `DELETE /cart/items/{itemId}`, `POST /cart/coupon` (supports `Authorization: Bearer` or `X-Guest-Token`)
- `POST /coupons/validate` — Validate coupon code against subtotal
- `POST /checkout` — Transactional order creation (`X-Idempotency-Key` supported), server-side pricing, pessimistic stock deduction
- `POST /payments/verify` — Server-side Razorpay HMAC-SHA256 signature verification
- `POST /payments/webhook/razorpay` — Idempotent Razorpay webhook receiver (`X-Razorpay-Signature`, `X-Razorpay-Event-Id`)
- `GET /orders/track/{orderNumber}` — Public order tracking with status history
- `GET /orders`, `GET /orders/{orderId}` — Authenticated customer order history

## 4. Customer Account (`/api/v1/account`) — Authenticated
- `GET /profile`, `PUT /profile`
- `GET /addresses`, `POST /addresses`, `DELETE /addresses/{id}`
- `GET /wishlist`, `POST /wishlist/{productId}`
- `POST /products/{productId}/reviews`

## 5. Administration (`/api/v1/admin`) — Role-Protected
- `GET /dashboard` — Real-time DB KPIs, 7-day sales chart, top products, low-stock alerts, recent orders
- `GET/POST/PUT /categories`
- `GET/POST/PUT/DELETE /products`
- `GET /inventory`, `POST /inventory/{variantId}/adjust`, `GET /inventory/movements`
- `GET /orders`, `PATCH /orders/{id}/status`, `POST /orders/{id}/cancel`, `POST /orders/{id}/refund`
- `GET /customers`, `PATCH /customers/{id}/status`
- `GET/POST/PUT/DELETE /coupons`
- `GET/POST/PUT /stores`, `GET/POST /delivery-zones`, `GET /delivery-slots`
- `GET/POST/DELETE /banners`, `GET/PUT /settings`, `GET /audit-logs`
- `GET /reports/orders/csv`, `GET /reports/orders/xlsx`
