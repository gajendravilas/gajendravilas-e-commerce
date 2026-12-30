import { Component, EventEmitter, Input, OnChanges, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Product, ProductVariant } from '../core/models';
import { CartService } from '../core/cart.service';
import { AuthService } from '../core/auth.service';
import { StorefrontService } from '../core/storefront.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'gv-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="gv-pcard">
      <div class="gv-pcard__media">
        <a [routerLink]="['/product', product.slug]">
          <img
            [src]="primaryImage()"
            [alt]="product.name"
            loading="lazy"
          />
        </a>

        @if (discountPercent() > 0) {
          <span class="gv-pcard__discount">{{ discountPercent() }}% OFF</span>
        }

        <button
          class="gv-pcard__wish"
          [class.active]="isWishlisted()"
          (click)="toggleWishlist($event)"
          aria-label="Toggle wishlist"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" [attr.fill]="isWishlisted() ? '#C24C19' : 'none'" [attr.stroke]="isWishlisted() ? '#C24C19' : 'currentColor'" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>

        @if (showQuickView) {
          <button class="gv-pcard__qv" (click)="quickView.emit(product)">Quick View</button>
        }
      </div>

      <div class="gv-pcard__body">
        <span class="gv-pcard__cat">{{ product.categoryName }}</span>
        <a [routerLink]="['/product', product.slug]" class="gv-pcard__title">{{ product.name }}</a>

        @if (product.variants.length > 0) {
          <div class="gv-pcard__weights">
            @for (v of product.variants; track v.id) {
              <button
                type="button"
                [class.selected]="selectedVariant()?.id === v.id"
                [disabled]="!v.inStock"
                (click)="selectedVariant.set(v)"
              >
                {{ v.label }}
              </button>
            }
          </div>
        }

        <div class="gv-pcard__price-row">
          <strong>₹{{ (selectedVariant()?.sellingPrice ?? product.startingPrice) | number:'1.0-0' }}</strong>
          @if ((selectedVariant()?.mrp ?? product.startingMrp) > (selectedVariant()?.sellingPrice ?? product.startingPrice)) {
            <span class="gv-pcard__mrp">₹{{ (selectedVariant()?.mrp ?? product.startingMrp) | number:'1.0-0' }}</span>
          }
        </div>

        @if (product.reviewCount > 0) {
          <div class="gv-pcard__rating">
            <span class="gv-stars">★★★★★</span>
            <span>({{ product.reviewCount }})</span>
          </div>
        } @else {
          <div class="gv-pcard__rating">
            <span class="gv-fresh-tag">Prepared Fresh Daily</span>
          </div>
        }

        <button
          class="gv-btn gv-btn--dark gv-btn--block gv-btn--sm"
          [disabled]="!selectedVariant()?.inStock || adding()"
          (click)="addToCart()"
        >
          {{ !selectedVariant()?.inStock ? 'Out of Stock' : (adding() ? 'Adding...' : 'Add to Cart') }}
        </button>
      </div>
    </article>
  `,
  styles: [`
    .gv-pcard {
      background: var(--gv-surface-card);
      border: 1px solid var(--gv-border-hairline);
      border-radius: var(--gv-radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: var(--gv-shadow-sm);
      transition: transform var(--gv-transition), box-shadow var(--gv-transition);
      &:hover {
        transform: translateY(-3px);
        box-shadow: var(--gv-shadow-md);
      }
    }
    .gv-pcard__media {
      position: relative;
      aspect-ratio: 4 / 3.8;
      background: var(--gv-bg-cream);
      overflow: hidden;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 350ms ease;
      }
      &:hover img { transform: scale(1.04); }
      &:hover .gv-pcard__qv { opacity: 1; }
    }
    .gv-pcard__discount {
      position: absolute;
      top: 10px;
      left: 10px;
      background: var(--gv-accent-primary);
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: var(--gv-radius-pill);
      letter-spacing: 0.04em;
    }
    .gv-pcard__wish {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.94);
      box-shadow: 0 2px 8px rgba(0,0,0,0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .gv-pcard__qv {
      position: absolute;
      bottom: 10px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(38, 18, 13, 0.85);
      color: #fff;
      border: none;
      border-radius: var(--gv-radius-pill);
      padding: 6px 14px;
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
      opacity: 0;
      transition: opacity var(--gv-transition);
    }
    .gv-pcard__body {
      padding: 13px;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 6px;
    }
    .gv-pcard__cat {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--gv-accent-gold);
      font-weight: 700;
    }
    .gv-pcard__title {
      font-weight: 600;
      font-size: 0.92rem;
      color: var(--gv-text-primary);
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 2.4em;
    }
    .gv-pcard__weights {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin: 2px 0;
      button {
        font-size: 0.72rem;
        padding: 3px 8px;
        border-radius: 6px;
        border: 1px solid var(--gv-border-strong);
        background: #fff;
        color: var(--gv-text-body);
        cursor: pointer;
        &.selected {
          border-color: var(--gv-accent-primary);
          background: var(--gv-accent-soft);
          color: var(--gv-accent-primary);
          font-weight: 600;
        }
        &:disabled { opacity: 0.4; text-decoration: line-through; cursor: not-allowed; }
      }
    }
    .gv-pcard__price-row {
      display: flex;
      align-items: baseline;
      gap: 7px;
      strong { font-size: 1rem; color: var(--gv-text-primary); }
    }
    .gv-pcard__mrp {
      font-size: 0.78rem;
      color: var(--gv-text-muted);
      text-decoration: line-through;
    }
    .gv-pcard__rating {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.75rem;
      color: var(--gv-text-muted);
      margin-bottom: 6px;
    }
    .gv-stars { color: var(--gv-accent-gold); letter-spacing: 1px; }
    .gv-fresh-tag { color: var(--gv-success); font-weight: 500; }
  `]
})
export class ProductCardComponent implements OnChanges {
  @Input({ required: true }) product!: Product;
  @Input() showQuickView = false;
  @Output() quickView = new EventEmitter<Product>();

  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly storefront = inject(StorefrontService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly selectedVariant = signal<ProductVariant | null>(null);
  readonly adding = signal(false);

  ngOnChanges(): void {
    if (this.product?.variants?.length) {
      const def = this.product.variants.find((v) => v.defaultVariant && v.inStock)
        ?? this.product.variants.find((v) => v.inStock)
        ?? this.product.variants[0];
      this.selectedVariant.set(def);
    }
  }

  primaryImage(): string {
    return this.product.images?.[0]?.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png';
  }

  discountPercent(): number {
    const v = this.selectedVariant();
    const mrp = v?.mrp ?? this.product.startingMrp;
    const sp = v?.sellingPrice ?? this.product.startingPrice;
    if (!mrp || mrp <= sp) return 0;
    return Math.round(((mrp - sp) / mrp) * 100);
  }

  isWishlisted(): boolean {
    return this.storefront.wishlistIds().has(this.product.id);
  }

  toggleWishlist(ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    if (!this.auth.isAuthenticated()) {
      this.toast.show('Please sign in to save favourites to your wishlist.', 'info');
      this.router.navigate(['/account/login']);
      return;
    }
    this.storefront.toggleWishlist(this.product.id).subscribe({
      next: (res) => this.toast.success(res.data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist'),
      error: () => this.toast.error('Unable to update wishlist')
    });
  }

  addToCart(): void {
    const v = this.selectedVariant();
    if (!v) return;
    this.adding.set(true);
    this.cart.addItem(v.id, 1, true).subscribe({
      next: () => this.adding.set(false),
      error: (err) => {
        this.adding.set(false);
        this.toast.error(err?.error?.message || 'Unable to add item');
      }
    });
  }
}
