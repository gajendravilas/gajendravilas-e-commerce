import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../core/storefront.service';
import { ToastService } from '../../core/toast.service';
import { I18nService } from '../../core/i18n.service';
import { Category, HomepageBanner, Product, ProductReview, StoreLocation } from '../../core/models';
import { ProductCardComponent } from '../../shared/product-card.component';

@Component({
  selector: 'gv-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent],
  template: `
    <!-- 1. Full-Bleed Editorial Hero Banner (Gemini Reference Pattern) -->
    <section class="gv-hero">
      @if (heroBanners().length > 0) {
        @let slide = heroBanners()[activeSlide()];
        <div class="gv-hero__bg" [style.backgroundImage]="'url(' + (slide.imageUrl || 'https://www.gajendravilas.com/assets/hero_food_composition.jpg') + ')'">
          <div class="gv-hero__overlay"></div>
          <div class="gv-container gv-hero__content">
            <span class="gv-eyebrow">{{ i18n.lang() === 'ta' ? i18n.t('heroEyebrow') : (slide.eyebrow || 'VIRUDHUNAGAR • SINCE 1978') }}</span>
            <h1 class="gv-serif">{{ i18n.lang() === 'ta' ? i18n.t('heroTitle') : slide.title }}</h1>
            <p class="gv-hero__sub">{{ i18n.lang() === 'ta' ? i18n.t('heroSub') : slide.subtitle }}</p>
            <div class="gv-hero__ctas">
              <a [routerLink]="slide.ctaLink || '/products'" class="gv-btn gv-btn--primary gv-btn--pill">
                {{ i18n.t('shopNow') }} →
              </a>
              <a routerLink="/quick-order" class="gv-btn gv-btn--glass gv-btn--pill">
                ⚡ {{ i18n.t('quickOrderCta') }}
              </a>
            </div>

            @if (heroBanners().length > 1) {
              <div class="gv-hero__controls">
                @for (b of heroBanners(); track b.id; let i = $index) {
                  <button [class.active]="activeSlide() === i" (click)="activeSlide.set(i)">0{{ i + 1 }}</button>
                }
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="gv-hero__bg" style="background-image: url('https://www.gajendravilas.com/assets/hero_food_composition.jpg')">
          <div class="gv-hero__overlay"></div>
          <div class="gv-container gv-hero__content">
            <span class="gv-eyebrow">VIRUDHUNAGAR • SINCE 1978</span>
            <h1 class="gv-serif">Since 1978 – The Traditional Taste of Sweets & Snacks</h1>
            <p class="gv-hero__sub">Born in Virudhunagar. Loved Everywhere. Prepared daily with pure cow ghee and zero preservatives.</p>
            <div class="gv-hero__ctas">
              <a routerLink="/products" class="gv-btn gv-btn--primary gv-btn--pill">Shop Now →</a>
              <a routerLink="/products" class="gv-btn gv-btn--glass gv-btn--pill">Explore Our Collection</a>
            </div>
          </div>
        </div>
      }
    </section>

    <!-- 1B. Tamil Nadu Local Same-Day Delivery & Pincode Checker Strip -->
    <section class="gv-tn-strip">
      <div class="gv-container gv-tn-strip__inner">
        <div class="gv-tn-strip__copy">
          <strong>{{ i18n.t('checkDelivery') }}</strong>
          <span>Virudhunagar Same-Day (626001) • Madurai Next-Day • Chennai & Coimbatore Express • 4 Branch Pickup</span>
        </div>
        <div class="gv-tn-strip__form">
          <input type="text" [(ngModel)]="homePincode" maxlength="6" placeholder="Pincode (e.g. 626001)" (keyup.enter)="checkHomePincode()" />
          <button type="button" class="gv-btn gv-btn--dark gv-btn--sm" (click)="checkHomePincode()">{{ i18n.t('checkBtn') }}</button>
        </div>
      </div>
      @if (homePincodeResult(); as r) {
        <div class="gv-container gv-tn-strip__res" [class.ok]="r.serviceable">
          {{ r.serviceable ? ('✓ ' + r.areaName + ', ' + r.city + ' — ' + (r.sameDayAvailable ? 'Same-Day Delivery Available!' : ('Est. ' + r.estimatedDays + ' day(s)')) + ' • Free delivery above ₹' + r.freeDeliveryThreshold) : r.message }}
        </div>
      }
    </section>

    <!-- 2. Shop By Category — Horizontal Circular Avatars (Gemini Reference Pattern) -->
    <section class="gv-section">
      <div class="gv-container">
        <div class="gv-section-header">
          <div>
            <span class="gv-eyebrow">SHOP BY CATEGORY</span>
            <h2 class="gv-serif">Explore Our Collections</h2>
            <p>Handcrafted Tamil sweets, pure cow ghee delicacies, and iconic Virudhunagar savouries.</p>
          </div>
          <a routerLink="/products" class="gv-view-all">View All →</a>
        </div>

        <div class="gv-cat-strip">
          @for (cat of categories(); track cat.id) {
            <a [routerLink]="['/products']" [queryParams]="{ category: cat.slug }" class="gv-cat-avatar">
              <div class="gv-cat-avatar__ring">
                <img [src]="cat.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png'" [alt]="cat.name" loading="lazy" />
              </div>
              <strong>{{ cat.name }}</strong>
              <span>{{ cat.tagline || cat.groupName }}</span>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- 3. Editorial Featured Collection Banners (2 Rounded Cards) -->
    <section class="gv-container gv-featured-banners">
      @for (fb of featuredBanners(); track fb.id) {
        <div class="gv-fbanner" [style.backgroundImage]="'url(' + fb.imageUrl + ')'">
          <div class="gv-fbanner__overlay"></div>
          <div class="gv-fbanner__body">
            <span class="gv-eyebrow">{{ fb.eyebrow }}</span>
            <h3 class="gv-serif">{{ fb.title }}</h3>
            <p>{{ fb.subtitle }}</p>
            <a [routerLink]="fb.ctaLink || '/products'" class="gv-btn gv-btn--glass gv-btn--pill gv-btn--sm">
              {{ fb.ctaLabel || 'Explore' }} →
            </a>
          </div>
        </div>
      }
    </section>

    <!-- 1B. Tamil Nadu Local Same-Day Delivery & Pincode Checker Strip -->
    <section class="gv-tn-strip">
      <div class="gv-container gv-tn-strip__inner">
        <div class="gv-tn-strip__copy">
          <strong>{{ i18n.t('checkDelivery') }}</strong>
          <span>Virudhunagar Same-Day (626001) • Madurai Next-Day • Chennai & Coimbatore Express • 4 Branch Pickup</span>
        </div>
        <div class="gv-tn-strip__form">
          <input type="text" [(ngModel)]="homePincode" maxlength="6" placeholder="Pincode (e.g. 626001)" (keyup.enter)="checkHomePincode()" />
          <button type="button" class="gv-btn gv-btn--dark gv-btn--sm" (click)="checkHomePincode()">{{ i18n.t('checkBtn') }}</button>
        </div>
      </div>
      @if (homePincodeResult(); as r) {
        <div class="gv-container gv-tn-strip__res" [class.ok]="r.serviceable">
          {{ r.serviceable ? ('✓ ' + r.areaName + ', ' + r.city + ' — ' + (r.sameDayAvailable ? 'Same-Day Delivery Available!' : ('Est. ' + r.estimatedDays + ' day(s)')) + ' • Free delivery above ₹' + r.freeDeliveryThreshold) : r.message }}
        </div>
      }
    </section>

    <!-- 4. Best-Selling Products Grid -->
    <section class="gv-section">
      <div class="gv-container">
        <div class="gv-section-header">
          <div>
            <span class="gv-eyebrow">BEST SELLERS</span>
            <h2 class="gv-serif">Loved by Generations</h2>
            <p>Our most requested Virudhunagar signature sweets and crunchy snacks.</p>
          </div>
          <a [routerLink]="['/products']" [queryParams]="{ bestSeller: true }" class="gv-view-all">View All →</a>
        </div>

        @if (loading()) {
          <div class="gv-pgrid">
            @for (n of [1,2,3,4]; track n) {
              <div class="gv-skeleton" style="height: 320px;"></div>
            }
          </div>
        } @else {
          <div class="gv-pgrid">
            @for (p of bestSellers(); track p.id) {
              <gv-product-card [product]="p" />
            }
          </div>
        }
      </div>
    </section>

    <!-- 5. Special Offer Promo Card with Copyable Coupon (Gemini Reference Pattern) -->
    <section class="gv-container">
      <div class="gv-offer-card">
        <div class="gv-offer-card__arcs" aria-hidden="true"></div>
        <span class="gv-eyebrow">SPECIAL OFFER</span>
        <h3 class="gv-serif">{{ storefront.settings()['checkout.promo_headline'] || 'Get 10% Off on your heritage order' }}</h3>
        <p>Valid on orders above ₹500 across our freshly prepared sweets, savouries, and royal gift boxes.</p>
        <button type="button" class="gv-copy-pill" (click)="copyPromoCode()">
          <span>Use Code:</span>
          <strong>{{ promoCode() }}</strong>
          <span class="gv-copy-pill__tag">{{ copied() ? 'Copied!' : 'Copy' }}</span>
        </button>
      </div>
    </section>

    <!-- 6. Festival Specials & Premium Gift Hampers -->
    <section class="gv-section">
      <div class="gv-container">
        <div class="gv-section-header">
          <div>
            <span class="gv-eyebrow">FRESHLY PREPARED & GIFTING</span>
            <h2 class="gv-serif">Festival Specials & Royal Hampers</h2>
            <p>Curated assortments crafted for family celebrations, weddings, and auspicious gifting.</p>
          </div>
          <a [routerLink]="['/products']" [queryParams]="{ festivalSpecial: true }" class="gv-view-all">Shop Festive →</a>
        </div>
        <div class="gv-pgrid">
          @for (p of featuredProducts(); track p.id) {
            <gv-product-card [product]="p" />
          }
        </div>
      </div>
    </section>

    <!-- 7. Official Heritage Story Section (From gajendravilas.com) -->
    <section class="gv-heritage">
      <div class="gv-container gv-heritage__grid">
        <div class="gv-heritage__media">
          <img src="https://www.gajendravilas.com/assets/founder.png" alt="Gajendra Vilas Heritage Founder" loading="lazy" />
          <div class="gv-heritage__badge">
            <span class="gv-serif">1978</span>
            <small>VIRUDHUNAGAR</small>
          </div>
        </div>
        <div class="gv-heritage__copy">
          <span class="gv-eyebrow">OUR HERITAGE STORY</span>
          <h2 class="gv-serif">Born in Virudhunagar. Loved Everywhere.</h2>
          <p>
            Welcome to Gajendra Vilas Sweets, where every sweet, savoury, and bakery delight carries the warmth of tradition and the joy of sharing. Our journey began in 1978 with a simple dream — to preserve our family's cherished recipes and bring authentic, native flavors to every home.
          </p>
          <p>
            Located near the historic Old Mariamman Temple in Virudhunagar, our master artisans follow time-honored techniques passed down through generations — utilizing pure cow's ghee, native farm ingredients, and a strict zero-preservatives policy.
          </p>
          <a routerLink="/about" class="gv-btn gv-btn--dark gv-btn--pill">Read Our Story →</a>
        </div>
      </div>
    </section>

    <!-- 8. Why Choose Gajendra Vilas (2x2 / 4-Column Trust Grid - Gemini Reference) -->
    <section class="gv-section">
      <div class="gv-container">
        <div class="gv-trust-grid">
          <div class="gv-trust-card">
            <div class="gv-trust-card__icon">✦</div>
            <h4>Fresh Every Day</h4>
            <p>Prepared daily in traditional woodfired batches</p>
          </div>
          <div class="gv-trust-card">
            <div class="gv-trust-card__icon">❖</div>
            <h4>Traditional Taste</h4>
            <p>Authentic Virudhunagar recipes since 1978</p>
          </div>
          <div class="gv-trust-card">
            <div class="gv-trust-card__icon">✧</div>
            <h4>Pure Cow Ghee</h4>
            <p>Natural ingredients with zero preservatives</p>
          </div>
          <div class="gv-trust-card">
            <div class="gv-trust-card__icon">✓</div>
            <h4>Secure Payments</h4>
            <p>UPI, Cards, Net Banking & Store Pickup</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 9. Customer Reviews (Real Virudhunagar Reviews from DB) -->
    @if (reviews().length > 0) {
      <section class="gv-section gv-reviews-sec">
        <div class="gv-container">
          <div class="gv-section-header">
            <div>
              <span class="gv-eyebrow">TRUSTED BY FAMILIES</span>
              <h2 class="gv-serif">Words from Our Patrons</h2>
            </div>
          </div>
          <div class="gv-reviews-grid">
            @for (r of reviews().slice(0, 3); track r.id) {
              <blockquote class="gv-review-card gv-card">
                <div class="gv-stars">★★★★★</div>
                <p>“{{ r.comment }}”</p>
                <footer>
                  <strong>{{ r.reviewerName }}</strong>
                  @if (r.reviewerLocation) { <span> • {{ r.reviewerLocation }}</span> }
                </footer>
              </blockquote>
            }
          </div>
        </div>
      </section>
    }

    <!-- 10. Store Locations Preview & WhatsApp Contact -->
    <section class="gv-container" style="margin-bottom: 12px;">
      <div class="gv-bulk-card">
        <div>
          <span class="gv-eyebrow">{{ i18n.t('bulkEyebrow') }}</span>
          <h3 class="gv-serif">{{ i18n.t('bulkTitle') }}</h3>
          <p>{{ i18n.t('bulkSub') }}</p>
        </div>
        <a href="https://wa.me/919345960019?text=Vanakkam%20Gajendra%20Vilas!%20I%20would%20like%20to%20enquire%20about%20bulk%20%2F%20wedding%20%2F%20festival%20sweet%20boxes." target="_blank" rel="noopener" class="gv-btn gv-btn--primary gv-btn--pill">
          {{ i18n.t('bulkCta') }} →
        </a>
      </div>
    </section>

    <section class="gv-section">
      <div class="gv-container">
        <div class="gv-section-header">
          <div>
            <span class="gv-eyebrow">VISIT US IN VIRUDHUNAGAR</span>
            <h2 class="gv-serif">Our 4 Iconic Store Locations</h2>
            <p>Open Everyday: 9:00 AM – 9:30 PM • Order online for delivery or express store pickup.</p>
          </div>
          <a routerLink="/stores" class="gv-view-all">All Stores & Maps →</a>
        </div>

        <div class="gv-stores-grid">
          @for (s of stores(); track s.id) {
            <div class="gv-store-card gv-card">
              @if (s.imageUrl) {
                <img [src]="s.imageUrl" [alt]="s.name" loading="lazy" />
              }
              <div class="gv-store-card__body">
                <h4 class="gv-serif">{{ s.name }}</h4>
                <p>{{ s.addressLine1 }}, {{ s.city }} – {{ s.pincode }}</p>
                <div class="gv-store-card__meta">
                  <span>{{ s.phone }}</span>
                  @if (s.googleMapsUrl) {
                    <a [href]="s.googleMapsUrl" target="_blank" rel="noopener">Directions →</a>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .gv-tn-strip {
      background: #fff;
      border-bottom: 1px solid var(--gv-border-hairline);
      padding: 16px 0;
      &__inner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
      }
      &__copy {
        strong { display: block; font-size: 0.92rem; color: var(--gv-text-primary); }
        span { font-size: 0.78rem; color: var(--gv-text-muted); }
      }
      &__form {
        display: flex;
        gap: 8px;
        input {
          width: 185px;
          padding: 8px 12px;
          border: 1px solid var(--gv-border-strong);
          border-radius: var(--gv-radius-sm);
          font-size: 0.84rem;
        }
      }
      &__res {
        margin-top: 8px;
        font-size: 0.82rem;
        color: var(--gv-warning);
        &.ok { color: var(--gv-success); font-weight: 600; }
      }
    }
    .gv-bulk-card {
      background: var(--gv-bg-cream);
      border: 1px solid var(--gv-accent-gold);
      border-radius: var(--gv-radius-xl);
      padding: 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
      h3 { margin: 6px 0 8px; font-size: 1.5rem; }
      p { margin: 0; max-width: 600px; font-size: 0.9rem; color: var(--gv-text-body); }
    }
    .gv-hero__bg {
      position: relative;
      min-height: 520px;
      @media (min-width: 768px) { min-height: 600px; }
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: flex-end;
      padding: 64px 0 48px;
    }
    .gv-hero__overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(12deg, rgba(29, 13, 8, 0.92) 0%, rgba(38, 18, 13, 0.65) 52%, rgba(38, 18, 13, 0.28) 100%);
    }
    .gv-hero__content {
      position: relative;
      z-index: 2;
      max-width: 680px;
      color: #fff;
      h1 {
        color: #fff;
        font-size: clamp(2rem, 4.6vw, 3.35rem);
        line-height: 1.12;
        margin: 10px 0 14px;
      }
    }
    .gv-hero__sub {
      color: rgba(255, 255, 255, 0.88);
      font-size: 1rem;
      margin: 0 0 24px;
      max-width: 540px;
    }
    .gv-hero__ctas {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .gv-hero__controls {
      display: flex;
      gap: 10px;
      margin-top: 28px;
      button {
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.55);
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        padding: 4px 2px;
        border-bottom: 2px solid transparent;
        &.active {
          color: var(--gv-accent-amber);
          border-bottom-color: var(--gv-accent-amber);
        }
      }
    }
    .gv-cat-strip {
      display: flex;
      gap: 18px;
      overflow-x: auto;
      padding: 6px 2px 12px;
      scrollbar-width: thin;
    }
    .gv-cat-avatar {
      flex: 0 0 104px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transition: transform var(--gv-transition);
      &:hover { transform: translateY(-3px); }
      strong { font-size: 0.82rem; color: var(--gv-text-primary); line-height: 1.2; }
      span { font-size: 0.7rem; color: var(--gv-text-muted); line-height: 1.2; }
    }
    .gv-cat-avatar__ring {
      width: 82px;
      height: 82px;
      border-radius: 50%;
      padding: 4px;
      background: #fff;
      border: 1.5px solid var(--gv-border-strong);
      box-shadow: var(--gv-shadow-sm);
      img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        background: var(--gv-bg-cream);
      }
    }
    .gv-featured-banners {
      display: grid;
      grid-template-columns: 1fr;
      gap: 18px;
      @media (min-width: 768px) { grid-template-columns: repeat(2, 1fr); }
    }
    .gv-fbanner {
      position: relative;
      min-height: 240px;
      border-radius: var(--gv-radius-xl);
      overflow: hidden;
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: flex-end;
      padding: 26px;
    }
    .gv-fbanner__overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(38,18,13,0.18) 0%, rgba(38,18,13,0.88) 100%);
    }
    .gv-fbanner__body {
      position: relative;
      z-index: 2;
      color: #fff;
      h3 { color: #fff; font-size: 1.55rem; margin: 6px 0 6px; }
      p { color: rgba(255,255,255,0.84); font-size: 0.88rem; margin: 0 0 16px; }
    }
    .gv-pgrid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
      @media (min-width: 768px) { grid-template-columns: repeat(3, 1fr); gap: 20px; }
      @media (min-width: 1100px) { grid-template-columns: repeat(4, 1fr); }
    }
    .gv-offer-card {
      position: relative;
      overflow: hidden;
      background: linear-gradient(135deg, #24100B 0%, #4A2318 100%);
      color: #fff;
      border-radius: var(--gv-radius-xl);
      padding: 36px 28px;
      border: 1px solid rgba(217, 159, 38, 0.35);
      h3 { color: #fff; font-size: clamp(1.5rem, 3vw, 2.1rem); margin: 8px 0 10px; max-width: 520px; }
      p { color: var(--gv-text-on-dark-muted); font-size: 0.92rem; margin: 0 0 22px; max-width: 480px; }
    }
    .gv-offer-card__arcs {
      position: absolute;
      right: -40px;
      bottom: -60px;
      width: 240px;
      height: 240px;
      border-radius: 50%;
      border: 24px solid rgba(217, 159, 38, 0.12);
      box-shadow: 0 0 0 28px rgba(217, 159, 38, 0.06);
      pointer-events: none;
    }
    .gv-copy-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 18px;
      border-radius: var(--gv-radius-pill);
      border: 1px solid rgba(255, 255, 255, 0.35);
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
      cursor: pointer;
      font-size: 0.88rem;
      strong { color: var(--gv-accent-amber); letter-spacing: 0.08em; }
    }
    .gv-copy-pill__tag {
      font-size: 0.72rem;
      padding: 3px 9px;
      border-radius: var(--gv-radius-pill);
      background: rgba(255,255,255,0.16);
    }
    .gv-heritage {
      background: var(--gv-bg-cream);
      border-top: 1px solid var(--gv-border-hairline);
      border-bottom: 1px solid var(--gv-border-hairline);
      padding: 56px 0;
    }
    .gv-heritage__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 32px;
      align-items: center;
      @media (min-width: 900px) { grid-template-columns: 0.9fr 1.1fr; gap: 52px; }
    }
    .gv-heritage__media {
      position: relative;
      img {
        width: 100%;
        max-height: 420px;
        object-fit: cover;
        border-radius: var(--gv-radius-xl);
        box-shadow: var(--gv-shadow-md);
        background: #fff;
      }
    }
    .gv-heritage__badge {
      position: absolute;
      bottom: 16px;
      right: 16px;
      background: var(--gv-surface-dark);
      color: #fff;
      padding: 12px 18px;
      border-radius: var(--gv-radius-md);
      text-align: center;
      border: 1px solid var(--gv-accent-gold);
      span { display: block; font-size: 1.5rem; color: var(--gv-accent-amber); }
      small { font-size: 9px; letter-spacing: 0.16em; }
    }
    .gv-heritage__copy {
      h2 { font-size: clamp(1.7rem, 3.2vw, 2.4rem); margin: 8px 0 14px; }
      p { margin: 0 0 14px; line-height: 1.7; }
    }
    .gv-trust-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
      @media (min-width: 900px) { grid-template-columns: repeat(4, 1fr); gap: 20px; }
    }
    .gv-trust-card {
      background: #fff;
      border: 1px solid var(--gv-border-hairline);
      border-radius: var(--gv-radius-lg);
      padding: 22px 18px;
      box-shadow: var(--gv-shadow-sm);
      h4 { font-family: var(--gv-font-sans); font-size: 0.95rem; font-weight: 700; margin: 12px 0 4px; }
      p { margin: 0; font-size: 0.8rem; color: var(--gv-text-muted); }
    }
    .gv-trust-card__icon {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: var(--gv-accent-soft);
      color: var(--gv-accent-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
    }
    .gv-reviews-sec { background: #fff; border-top: 1px solid var(--gv-border-hairline); border-bottom: 1px solid var(--gv-border-hairline); }
    .gv-reviews-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 18px;
      @media (min-width: 768px) { grid-template-columns: repeat(3, 1fr); }
    }
    .gv-review-card {
      margin: 0;
      padding: 22px;
      .gv-stars { color: var(--gv-accent-gold); margin-bottom: 10px; }
      p { font-size: 0.9rem; line-height: 1.6; margin: 0 0 14px; }
      footer { font-size: 0.82rem; color: var(--gv-text-muted); strong { color: var(--gv-text-primary); } }
    }
    .gv-stores-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 18px;
      @media (min-width: 640px) { grid-template-columns: repeat(2, 1fr); }
      @media (min-width: 1024px) { grid-template-columns: repeat(4, 1fr); }
    }
    .gv-store-card {
      overflow: hidden;
      img { width: 100%; height: 150px; object-fit: cover; }
      &__body { padding: 16px; }
      h4 { font-size: 1.05rem; margin: 0 0 6px; }
      p { font-size: 0.8rem; color: var(--gv-text-muted); margin: 0 0 12px; }
      &__meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.78rem;
        font-weight: 600;
        a { color: var(--gv-accent-primary); }
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  readonly storefront = inject(StorefrontService);
  private readonly toast = inject(ToastService);
  readonly i18n = inject(I18nService);

  homePincode = '';
  readonly homePincodeResult = signal<any>(null);

  readonly categories = signal<Category[]>([]);
  readonly bestSellers = signal<Product[]>([]);
  readonly featuredProducts = signal<Product[]>([]);
  readonly heroBanners = signal<HomepageBanner[]>([]);
  readonly featuredBanners = signal<HomepageBanner[]>([]);
  readonly reviews = signal<ProductReview[]>([]);
  readonly stores = signal<StoreLocation[]>([]);
  readonly activeSlide = signal(0);
  readonly loading = signal(true);
  readonly copied = signal(false);

  promoCode(): string {
    return this.storefront.settings()['checkout.promo_code'] || 'GV1978';
  }

  ngOnInit(): void {
    this.storefront.getCategories().subscribe((r) => this.categories.set(r.data || []));
    this.storefront.getBanners().subscribe((r) => {
      const all = r.data || [];
      this.heroBanners.set(all.filter((b) => b.slot === 'HERO'));
      this.featuredBanners.set(all.filter((b) => b.slot === 'FEATURED_COLLECTION'));
    });
    this.storefront.getProducts({ bestSeller: true, size: 8 }).subscribe({
      next: (r) => {
        this.bestSellers.set(r.data?.content || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
    this.storefront.getProducts({ featured: true, size: 4 }).subscribe((r) => this.featuredProducts.set(r.data?.content || []));
    this.storefront.getRecentReviews().subscribe((r) => this.reviews.set(r.data || []));
    this.storefront.getStores().subscribe((r) => this.stores.set(r.data || []));
  }

  copyPromoCode(): void {
    const code = this.promoCode();
    navigator.clipboard?.writeText(code).catch(() => {});
    this.copied.set(true);
    this.toast.success(`Coupon code ${code} copied!`);
    setTimeout(() => this.copied.set(false), 2500);
  }

  checkHomePincode(): void {
    if (!this.homePincode.trim()) return;
    this.storefront.checkPincode(this.homePincode.trim()).subscribe((r) => this.homePincodeResult.set(r.data));
  }
}
