import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../core/storefront.service';
import { CartService } from '../../core/cart.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Product, ProductReview, ProductVariant } from '../../core/models';
import { ProductCardComponent } from '../../shared/product-card.component';

@Component({
  selector: 'gv-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent],
  template: `
    <div class="gv-container gv-pdp-wrap">
      @if (loading()) {
        <div class="gv-skeleton" style="height: 460px;"></div>
      } @else if (product(); as p) {
        <nav class="gv-breadcrumb">
          <a routerLink="/">Home</a> /
          <a [routerLink]="['/products']" [queryParams]="{ category: p.categorySlug }">{{ p.categoryName }}</a> /
          <span>{{ p.name }}</span>
        </nav>

        <div class="gv-pdp-grid">
          <!-- Gallery -->
          <div class="gv-pdp-gallery">
            <div class="gv-pdp-main-img gv-card">
              <img [src]="activeImage() || p.images[0]?.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png'" [alt]="p.name" />
            </div>
            @if (p.images.length > 1) {
              <div class="gv-pdp-thumbs">
                @for (img of p.images; track img.id) {
                  <button (click)="activeImage.set(img.imageUrl)" [class.active]="activeImage() === img.imageUrl">
                    <img [src]="img.imageUrl" [alt]="img.altText || p.name" />
                  </button>
                }
              </div>
            }
          </div>

          <!-- Purchase Panel -->
          <div class="gv-pdp-info">
            <span class="gv-eyebrow">{{ p.categoryName }}</span>
            <h1 class="gv-serif">{{ p.name }}</h1>
            <p class="gv-pdp-desc">{{ p.description || p.shortDescription }}</p>

            @if (selectedVariant(); as v) {
              <div class="gv-pdp-price">
                <strong class="gv-pdp-price__now">₹{{ v.sellingPrice | number:'1.0-0' }}</strong>
                @if (v.mrp > v.sellingPrice) {
                  <span class="gv-pdp-price__mrp">₹{{ v.mrp | number:'1.0-0' }}</span>
                }
                <span class="gv-badge" [class]="v.inStock ? 'gv-badge gv-badge--success' : 'gv-badge gv-badge--danger'">
                  {{ v.inStock ? (v.lowStock ? 'Only ' + v.availableStock + ' left' : 'In Stock') : 'Out of Stock' }}
                </span>
              </div>
              <small class="gv-tax-note">Inclusive of fresh packaging • +{{ v.taxPercent }}% GST at checkout • SKU: {{ v.sku }}</small>
            }

            <!-- Weight Selection -->
            <div class="gv-pdp-section">
              <label class="gv-label">Select Weight / Pack</label>
              <div class="gv-weight-pills">
                @for (v of p.variants; track v.id) {
                  <button
                    type="button"
                    [class.selected]="selectedVariant()?.id === v.id"
                    [disabled]="!v.inStock"
                    (click)="selectedVariant.set(v)"
                  >
                    <strong>{{ v.label }}</strong>
                    <span>₹{{ v.sellingPrice | number:'1.0-0' }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Quantity + CTAs -->
            <div class="gv-pdp-actions">
              <div class="gv-qty-box">
                <button (click)="qty.set(qty() > 1 ? qty() - 1 : 1)">−</button>
                <span>{{ qty() }}</span>
                <button (click)="qty.set(qty() + 1)">+</button>
              </div>
              <button class="gv-btn gv-btn--dark gv-btn--pill" [disabled]="!selectedVariant()?.inStock" (click)="addToCart(false)">
                Add to Bag
              </button>
              <button class="gv-btn gv-btn--primary gv-btn--pill" [disabled]="!selectedVariant()?.inStock" (click)="addToCart(true)">
                Buy Now
              </button>
            </div>

            <!-- Pincode Serviceability Checker -->
            <div class="gv-pincode-box gv-card">
              <label class="gv-label">Check Delivery Availability</label>
              <div class="gv-pincode-row">
                <input type="text" [(ngModel)]="pincode" placeholder="Enter 6-digit pincode (e.g. 626001)" maxlength="6" />
                <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="checkPincode()">Check</button>
              </div>
              @if (deliveryCheck(); as dc) {
                @if (dc.serviceable) {
                  <p class="gv-ok">
                    ✓ Delivery available to {{ dc.areaName }}, {{ dc.city }}
                    ({{ dc.sameDayAvailable ? 'Same-day delivery available' : ('Est. ' + dc.estimatedDays + ' day(s)') }},
                    Free above ₹{{ dc.freeDeliveryThreshold }}).
                  </p>
                } @else {
                  <p class="gv-warn">{{ dc.message }}</p>
                }
              }
            </div>

            <!-- Ingredients, Allergens, Shelf Life & Storage -->
            <div class="gv-specs gv-card">
              @if (p.ingredients.length > 0) {
                <div><strong>Ingredients:</strong> {{ p.ingredients.join(', ') }}</div>
              }
              @if (p.allergenInfo) {
                <div><strong>Allergen Info:</strong> {{ p.allergenInfo }}</div>
              }
              @if (p.shelfLifeNote) {
                <div><strong>Shelf Life:</strong> {{ p.shelfLifeNote }}</div>
              }
              @if (p.storageInstructions) {
                <div><strong>Storage:</strong> {{ p.storageInstructions }}</div>
              }
            </div>
          </div>
        </div>

        <!-- Customer Reviews -->
        <section class="gv-pdp-reviews">
          <h2 class="gv-serif">Customer Reviews ({{ reviews().length }})</h2>
          <div class="gv-pdp-reviews__grid">
            <div>
              @for (r of reviews(); track r.id) {
                <div class="gv-card gv-rev-item">
                  <div class="gv-stars">{{ '★'.repeat(r.rating) }}</div>
                  @if (r.title) { <strong>{{ r.title }}</strong> }
                  <p>{{ r.comment }}</p>
                  <small>{{ r.reviewerName }} {{ r.reviewerLocation ? '• ' + r.reviewerLocation : '' }}</small>
                </div>
              } @empty {
                <p class="gv-muted">No reviews yet. Be the first to share your experience!</p>
              }
            </div>

            @if (auth.isAuthenticated()) {
              <form (ngSubmit)="submitReview()" class="gv-card gv-rev-form">
                <h3 class="gv-serif">Write a Review</h3>
                <div class="gv-field">
                  <label>Rating</label>
                  <select [(ngModel)]="reviewRating" name="rating">
                    <option [ngValue]="5">5 Stars — Excellent</option>
                    <option [ngValue]="4">4 Stars — Very Good</option>
                    <option [ngValue]="3">3 Stars — Good</option>
                    <option [ngValue]="2">2 Stars — Fair</option>
                    <option [ngValue]="1">1 Star — Needs Improvement</option>
                  </select>
                </div>
                <div class="gv-field">
                  <label>Headline</label>
                  <input type="text" [(ngModel)]="reviewTitle" name="title" placeholder="Authentic taste!" />
                </div>
                <div class="gv-field">
                  <label>Your Review</label>
                  <textarea [(ngModel)]="reviewComment" name="comment" rows="3" required placeholder="Share freshness, flavour, and packaging..."></textarea>
                </div>
                <button type="submit" class="gv-btn gv-btn--dark gv-btn--sm">Submit Review</button>
              </form>
            }
          </div>
        </section>

        <!-- Related Products -->
        @if (related().length > 0) {
          <section class="gv-section">
            <h2 class="gv-serif" style="margin-bottom: 20px;">You May Also Enjoy</h2>
            <div class="gv-rel-grid">
              @for (rp of related().slice(0, 4); track rp.id) {
                <gv-product-card [product]="rp" />
              }
            </div>
          </section>
        }
      }
    </div>
  `,
  styles: [`
    .gv-pdp-wrap { padding-top: 24px; padding-bottom: 64px; }
    .gv-breadcrumb { font-size: 0.82rem; color: var(--gv-text-muted); margin-bottom: 20px; a:hover { color: var(--gv-accent-primary); } }
    .gv-pdp-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 32px;
      @media (min-width: 900px) { grid-template-columns: 1fr 1.1fr; gap: 48px; }
    }
    .gv-pdp-main-img {
      overflow: hidden;
      background: var(--gv-bg-cream);
      img { width: 100%; aspect-ratio: 4/3.6; object-fit: cover; }
    }
    .gv-pdp-thumbs {
      display: flex;
      gap: 10px;
      margin-top: 12px;
      button {
        width: 72px;
        height: 72px;
        padding: 0;
        border-radius: var(--gv-radius-sm);
        overflow: hidden;
        border: 2px solid transparent;
        cursor: pointer;
        &.active { border-color: var(--gv-accent-primary); }
        img { width: 100%; height: 100%; object-fit: cover; }
      }
    }
    .gv-pdp-info h1 { font-size: clamp(1.8rem, 3.2vw, 2.5rem); margin: 6px 0 12px; }
    .gv-pdp-desc { color: var(--gv-text-body); margin: 0 0 18px; line-height: 1.65; }
    .gv-pdp-price {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 4px;
      &__now { font-size: 1.75rem; color: var(--gv-text-primary); }
      &__mrp { font-size: 1rem; color: var(--gv-text-muted); text-decoration: line-through; }
    }
    .gv-tax-note { display: block; color: var(--gv-text-muted); font-size: 0.78rem; margin-bottom: 20px; }
    .gv-label { display: block; font-size: 0.82rem; font-weight: 700; color: var(--gv-text-primary); margin-bottom: 8px; }
    .gv-weight-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 22px;
      button {
        padding: 10px 16px;
        border-radius: var(--gv-radius-md);
        border: 1.5px solid var(--gv-border-strong);
        background: #fff;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 88px;
        strong { font-size: 0.88rem; }
        span { font-size: 0.78rem; color: var(--gv-text-muted); }
        &.selected { border-color: var(--gv-accent-primary); background: var(--gv-accent-soft); }
        &:disabled { opacity: 0.45; cursor: not-allowed; }
      }
    }
    .gv-pdp-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      margin-bottom: 22px;
    }
    .gv-qty-box {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--gv-border-strong);
      border-radius: var(--gv-radius-pill);
      background: #fff;
      button { border: none; background: transparent; width: 38px; height: 42px; font-size: 1.1rem; cursor: pointer; }
      span { padding: 0 12px; font-weight: 700; }
    }
    .gv-pincode-box {
      padding: 16px;
      margin-bottom: 18px;
    }
    .gv-pincode-row {
      display: flex;
      gap: 10px;
      input { flex: 1; padding: 9px 12px; border: 1px solid var(--gv-border-strong); border-radius: var(--gv-radius-sm); }
    }
    .gv-ok { color: var(--gv-success); font-size: 0.82rem; margin: 10px 0 0; }
    .gv-warn { color: var(--gv-warning); font-size: 0.82rem; margin: 10px 0 0; }
    .gv-specs {
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 0.86rem;
    }
    .gv-pdp-reviews { margin-top: 48px; }
    .gv-pdp-reviews__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      margin-top: 16px;
      @media (min-width: 820px) { grid-template-columns: 1.2fr 0.8fr; align-items: start; }
    }
    .gv-rev-item { padding: 16px; margin-bottom: 12px; .gv-stars { color: var(--gv-accent-gold); } p { margin: 6px 0; font-size: 0.88rem; } small { color: var(--gv-text-muted); } }
    .gv-rev-form { padding: 20px; }
    .gv-rel-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      @media (min-width: 900px) { grid-template-columns: repeat(4, 1fr); }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storefront = inject(StorefrontService);
  private readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly product = signal<Product | null>(null);
  readonly related = signal<Product[]>([]);
  readonly reviews = signal<ProductReview[]>([]);
  readonly selectedVariant = signal<ProductVariant | null>(null);
  readonly activeImage = signal<string | null>(null);
  readonly qty = signal(1);
  readonly loading = signal(true);
  readonly deliveryCheck = signal<any>(null);

  pincode = '';
  reviewRating = 5;
  reviewTitle = '';
  reviewComment = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      if (!slug) return;
      this.loading.set(true);
      this.storefront.getProductBySlug(slug).subscribe({
        next: (r) => {
          const p = r.data;
          this.product.set(p);
          this.activeImage.set(p.images?.[0]?.imageUrl || null);
          const def = p.variants.find((v) => v.defaultVariant && v.inStock) ?? p.variants[0] ?? null;
          this.selectedVariant.set(def);
          this.loading.set(false);
          this.storefront.getProductReviews(p.id).subscribe((rr) => this.reviews.set(rr.data || []));
          this.storefront.getRelatedProducts(slug).subscribe((rel) => this.related.set(rel.data || []));
        },
        error: () => this.loading.set(false)
      });
    });
  }

  addToCart(buyNow: boolean): void {
    const v = this.selectedVariant();
    if (!v) return;
    this.cart.addItem(v.id, this.qty(), !buyNow).subscribe({
      next: () => {
        if (buyNow) this.router.navigate(['/checkout']);
      },
      error: (err) => this.toast.error(err?.error?.message || 'Unable to add item')
    });
  }

  checkPincode(): void {
    if (!this.pincode.trim()) return;
    this.storefront.checkPincode(this.pincode.trim()).subscribe((r) => this.deliveryCheck.set(r.data));
  }

  submitReview(): void {
    const p = this.product();
    if (!p || !this.reviewComment.trim()) return;
    this.storefront.addProductReview(p.id, {
      rating: this.reviewRating,
      title: this.reviewTitle.trim() || undefined,
      comment: this.reviewComment.trim()
    }).subscribe({
      next: (r) => {
        this.reviews.update((list) => [r.data, ...list]);
        this.reviewTitle = '';
        this.reviewComment = '';
        this.toast.success('Thank you for reviewing this delicacy!');
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not submit review')
    });
  }
}
