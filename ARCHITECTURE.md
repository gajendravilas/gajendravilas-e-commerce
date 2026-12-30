# Gajendra Vilas E-Commerce Platform — Architecture & Design System

## 1. Brand & Visual Design System

The Gajendra Vilas platform fuses the **modern luxury Indian heritage editorial layout** from the Gemini Design Reference (`SareeAura`) with the **authentic brand identity** of **Gajendra Vilas – Raja Sweets & Snacks** (Virudhunagar, Tamil Nadu, established 1978, `https://www.gajendravilas.com/`).

### 1.1 Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--gv-bg-canvas` | `#FAF8F5` | Primary warm ivory page canvas |
| `--gv-bg-cream` | `#FFF7E6` | Heritage cream callout sections & subtle tints |
| `--gv-surface-card` | `#FFFFFF` | Elevated crisp white product & info cards |
| `--gv-surface-dark` | `#2B140E` | Deep heritage espresso luxury surfaces (footer, promo banners, primary dark CTAs) |
| `--gv-surface-dark-elevated` | `#452219` | Official Gajendra Vilas espresso brown (hover states, dark cards, admin sidebar) |
| `--gv-accent-primary` | `#C24C19` | Official Gajendra Vilas terracotta / burnt orange (primary action pill, active states) |
| `--gv-accent-primary-hover` | `#A63E14` | Terracotta hover state |
| `--gv-accent-gold` | `#D99F26` | Champagne / heritage gold (tracked eyebrows, promo highlights, star ratings, borders) |
| `--gv-accent-amber` | `#F4A340` | Warm amber accents & badges |
| `--gv-text-primary` | `#1F130E` | High-contrast espresso-charcoal headings and prices |
| `--gv-text-body` | `#4A3024` | Official warm cocoa body copy |
| `--gv-text-muted` | `#7A6358` | Subtitles, metadata, review counts |
| `--gv-border-hairline` | `#EAE0D5` | Subtle warm hairline dividers & card borders |
| `--gv-success` | `#1F7A4C` | Stock availability, confirmed orders |
| `--gv-warning` | `#B86E00` | Low stock alerts, pending status |
| `--gv-danger` | `#B42318` | Out of stock, cancellations, validation errors |

### 1.2 Typography

- **Display / Headings / Brand Wordmark:** `'Playfair Display', Georgia, serif` — high-contrast editorial serif for hero headlines, section H2s, featured banners, and drawer titles.
- **UI / Body / Eyebrows / Buttons:** `'Plus Jakarta Sans', 'Noto Sans Tamil', sans-serif` — clean geometric sans-serif with wide-tracked uppercase eyebrows (`0.16em` letter-spacing, `11px`, gold/terracotta).

### 1.3 Layout & Component Patterns (From Gemini Reference)

- **Sticky Header** with brand emblem, serif wordmark + micro-tagline (`VIRUDHUNAGAR • SINCE 1978`), search trigger, account, wishlist, and shopping bag with item count badge.
- **Full-Bleed Editorial Hero Banner** with dark gradient overlay, gold tracked eyebrow, serif H1, pill primary CTA (`border-radius: 9999px`), and multi-slide controls.
- **Horizontal Circular Category Avatars** (`80px` diameter, crisp white inner ring + subtle warm border, centered title + variety subtitle).
- **Rounded Editorial Collection Cards** (`border-radius: 16–20px`) with dark gradient overlay and translucent outlined pill buttons.
- **2-Column (Mobile) / 4-Column (Desktop) Product Grid** with crisp white `16px`-radius cards, floating circular Wishlist heart button, weight selector pills, star ratings, and full-width dark `Add to Cart` button.
- **Dark Gradient Special Offer Banner** with decorative concentric arcs and one-click copyable coupon pill.
- **2×2 / 4-Column Trust Value Grid** with soft ivory icon circles.
- **Dark Luxury Footer** with newsletter form, social buttons, collapsible mobile accordions, and scroll-to-top button.
- **Slide-Over Left Navigation Drawer** and **Slide-Over Right Shopping Bag Drawer** with free-delivery threshold progress, inline coupon input, and checkout CTA.

---

## 2. System Architecture (Modular Monolith)

```mermaid
flowchart LR
  User["Customer / Admin Browser"] --> Amplify["AWS Amplify (Angular 21 SPA)"]
  Amplify -->|HTTPS REST API /api/v1| Proxy["Nginx / Caddy Reverse Proxy"]
  Proxy --> API["Spring Boot 3.4 Modular Monolith (Java 21)"]
  API --> DB[("PostgreSQL 16+ (Flyway Managed)")]
  API --> Razorpay["Razorpay Payment Gateway + Webhooks"]
  API --> S3["AWS S3 (Product & Store Assets)"]
  API --> SMTP["SMTP / WhatsApp Notifications"]
```

### 2.1 Backend Domain Modules (`com.gajendravilas.*`)

| Module | Responsibility |
|---|---|
| `auth` | User registration, login, JWT access tokens, rotating refresh tokens, password reset, login attempt lockout, RBAC (`SUPER_ADMIN`, `ADMIN`, `STORE_MANAGER`, `INVENTORY_MANAGER`, `ORDER_MANAGER`, `CUSTOMER`) |
| `catalog` | Categories, products, multiple images, configurable weight variants (`250g`, `500g`, `1kg`, etc.), ingredients, allergens, shelf-life, storage instructions |
| `inventory` | Variant-level stock quantities, low-stock thresholds, pessimistic-locked (`SELECT ... FOR UPDATE`) stock deduction on order and restoration on cancellation, stock movement ledger |
| `cart` | Authenticated & guest (`X-Guest-Token`) persistent carts with server-side price, tax, discount, and delivery calculation |
| `promotion` | Fixed & percentage coupons, min order value, max discount cap, per-customer & global usage limits, product/category scoping |
| `store` | Multi-store locations (4 Virudhunagar branches), pickup availability, postal-code delivery zones, free-delivery thresholds, delivery slots, holiday/cutoff rules |
| `order` | Transactional checkout, unique order numbers (`GV-YYYYMMDD-XXXXXX`), variant & price snapshots, status state machine (`PENDING` → `DELIVERED` / `CANCELLED` / `REFUNDED`), status history, printable invoices |
| `payment` | `PaymentGateway` interface + `RazorpayPaymentGateway` implementation, server-side order creation, HMAC-SHA256 payment & webhook signature verification, idempotent `payment_webhook_events`, refund tracking |
| `customer` | Profiles, address book, wishlists, verified product reviews, notification preferences |
| `content` | Homepage banners, testimonials, newsletter subscriptions, configurable `application_settings` |
| `admin` | Real-time DB analytics dashboard, CRUD management across all domains, CSV/Excel report exports, audit log viewer |

### 2.2 Frontend Architecture (Angular 21)

- **Standalone Components** with **TypeScript Strict Mode** and **Angular Signals** for reactive cart, auth, wishlist, and toast state.
- **Lazy-Loaded Feature Routes** splitting customer storefront (`/`, `/products`, `/product/:slug`, `/cart`, `/checkout`, `/account`, `/stores`) from the secured administration dashboard (`/admin/*`).
- **HTTP Interceptors**: `authInterceptor` attaches Bearer JWT and transparently handles 401 token refresh; `guestTokenInterceptor` attaches persistent guest cart token.
- **Route Guards**: `authGuard` and `adminGuard` (backed by strict server-side `@PreAuthorize` checks on every backend endpoint).
