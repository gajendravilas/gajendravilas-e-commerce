import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../core/storefront.service';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';
import { I18nService } from '../../core/i18n.service';
import { Category, Product, ProductVariant } from '../../core/models';

@Component({
  selector: 'gv-quick-order',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="gv-qo-hero">
      <div class="gv-container">
        <span class="gv-eyebrow">{{ i18n.lang() === 'ta' ? 'தமிழ்நாடு விரைவு ஆர்டர்' : 'TAMIL NADU EXPRESS MENU' }}</span>
        <h1 class="gv-serif">{{ i18n.lang() === 'ta' ? 'விரைவு ஆர்டர் பட்டியல்' : 'Quick Order Menu' }}</h1>
        <p>{{ i18n.lang() === 'ta' ? '250g, 500g, 1kg எடையைத் தேர்ந்தெடுத்து ஒரே பக்கத்தில் விரைவாக ஆர்டர் செய்யுங்கள்.' : 'Pick weights (250g / 500g / 1kg) and add multiple sweets & savouries in seconds — just like ordering at our Virudhunagar counter.' }}</p>

        <div class="gv-qo-controls">
          <input type="search" [(ngModel)]="searchText" [placeholder]="i18n.lang() === 'ta' ? 'அல்வா, மைசூர் பாக், காரா சேவு தேடுங்கள்...' : 'Filter sweets & snacks (Halwa, Mysore Pak, Kara Sevu...)'" />
          <div class="gv-qo-cats">
            <button [class.active]="activeCat() === ''" (click)="activeCat.set('')">All</button>
            @for (c of categories(); track c.id) {
              <button [class.active]="activeCat() === c.slug" (click)="activeCat.set(c.slug)">{{ c.name }}</button>
            }
          </div>
        </div>
      </div>
    </div>

    <div class="gv-container gv-qo-list">
      @if (loading()) {
        @for (n of [1,2,3,4,5]; track n) {
          <div class="gv-skeleton" style="height: 112px; margin-bottom: 12px;"></div>
        }
      } @else {
        @for (p of filteredProducts(); track p.id) {
          @let sel = getSelectedVariant(p);
          <div class="gv-qo-row gv-card">
            <img [src]="p.images[0]?.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png'" [alt]="p.name" loading="lazy" />

            <div class="gv-qo-row__info">
              <div class="gv-qo-row__top">
                <span class="gv-veg-dot" title="100% Pure Vegetarian"></span>
                <span class="gv-qo-cat">{{ p.categoryName }}</span>
                @if (p.bestSeller) { <span class="gv-badge gv-badge--gold">Best Seller</span> }
              </div>
              <a [routerLink]="['/product', p.slug]" class="gv-qo-title">{{ p.name }}</a>
              <p class="gv-qo-desc">{{ p.shortDescription }}</p>

              <div class="gv-qo-weights">
                @for (v of p.variants; track v.id) {
                  <button
                    type="button"
                    [class.selected]="sel?.id === v.id"
                    [disabled]="!v.inStock"
                    (click)="selectVariant(p.id, v)"
                  >
                    {{ v.label }} — ₹{{ v.sellingPrice | number:'1.0-0' }}
                  </button>
                }
              </div>
            </div>

            <div class="gv-qo-row__cta">
              @if (sel) {
                <div class="gv-qo-price">
                  <strong>₹{{ sel.sellingPrice | number:'1.0-0' }}</strong>
                  @if (sel.mrp > sel.sellingPrice) {
                    <small>₹{{ sel.mrp | number:'1.0-0' }}</small>
                  }
                </div>
                <button
                  class="gv-btn gv-btn--dark gv-btn--sm"
                  [disabled]="!sel.inStock || addingId() === sel.id"
                  (click)="quickAdd(sel)"
                >
                  {{ !sel.inStock ? 'Sold Out' : (addingId() === sel.id ? 'Adding...' : '+ ' + i18n.t('addToBag')) }}
                </button>
              }
            </div>
          </div>
        } @empty {
          <div class="gv-card" style="padding: 40px; text-align: center;">
            <p>No items match your filter.</p>
          </div>
        }
      }
    </div>

    <!-- Sticky Bottom Summary Bar (Swiggy / TN Local Counter Flow) -->
    @if (cart.cart(); as c) {
      @if (c.totalItemCount > 0) {
        <div class="gv-qo-sticky">
          <div class="gv-container gv-qo-sticky__inner">
            <div>
              <strong>{{ c.totalItemCount }} item(s) • ₹{{ c.totalAmount | number:'1.0-0' }}</strong>
              @if (c.subtotal < (c.minOrderAmount || 500)) {
                <span>Min order ₹{{ (c.minOrderAmount || 500) | number:'1.0-0' }} — Add ₹{{ ((c.minOrderAmount || 500) - c.subtotal) | number:'1.0-0' }} more</span>
              } @else {
                <span>{{ c.subtotal >= c.freeDeliveryThreshold ? 'Free Delivery Unlocked!' : 'Add ₹' + ((c.freeDeliveryThreshold - c.subtotal) | number:'1.0-0') + ' for Free Delivery' }}</span>
              }
            </div>
            <div class="gv-qo-sticky__btns">
              <button class="gv-btn gv-btn--outline gv-btn--sm gv-wa-btn" (click)="orderOnWhatsApp()">
                WhatsApp
              </button>
              @if (c.subtotal >= (c.minOrderAmount || 500)) {
                <a routerLink="/checkout" class="gv-btn gv-btn--primary gv-btn--pill gv-btn--sm">
                  {{ i18n.t('checkoutBtn') }} →
                </a>
              }
            </div>
          </div>
        </div>
      }
    }
  `,
  styles: [`
    .gv-qo-hero {
      background: var(--gv-bg-cream);
      border-bottom: 1px solid var(--gv-border-hairline);
      padding: 30px 0 24px;
      h1 { margin: 6px 0 6px; font-size: clamp(1.75rem, 3.5vw, 2.4rem); }
      p { margin: 0 0 18px; color: var(--gv-text-muted); max-width: 680px; font-size: 0.92rem; }
    }
    .gv-qo-controls {
      display: flex;
      flex-direction: column;
      gap: 12px;
      input {
        max-width: 460px;
        padding: 11px 16px;
        border: 1px solid var(--gv-border-strong);
        border-radius: var(--gv-radius-pill);
        background: #fff;
        font-size: 0.9rem;
      }
    }
    .gv-qo-cats {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 4px;
      button {
        white-space: nowrap;
        padding: 7px 14px;
        border-radius: var(--gv-radius-pill);
        border: 1px solid var(--gv-border-strong);
        background: #fff;
        font-size: 0.8rem;
        font-weight: 600;
        cursor: pointer;
        &.active { background: var(--gv-surface-dark); color: #fff; border-color: var(--gv-surface-dark); }
      }
    }
    .gv-qo-list {
      padding-top: 22px;
      padding-bottom: 120px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .gv-qo-row {
      display: flex;
      gap: 14px;
      padding: 14px;
      align-items: center;
      flex-wrap: wrap;
      img {
        width: 84px;
        height: 84px;
        border-radius: var(--gv-radius-md);
        object-fit: cover;
        background: var(--gv-bg-cream);
        flex-shrink: 0;
      }
      &__info { flex: 1; min-width: 210px; }
      &__top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
      &__cta {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        min-width: 120px;
      }
    }
    .gv-veg-dot {
      width: 14px;
      height: 14px;
      border: 1.5px solid #1F7A4C;
      border-radius: 3px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      &::after {
        content: '';
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #1F7A4C;
      }
    }
    .gv-qo-cat { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--gv-accent-gold); font-weight: 700; }
    .gv-qo-title { font-weight: 700; font-size: 1rem; color: var(--gv-text-primary); display: block; }
    .gv-qo-desc { margin: 3px 0 8px; font-size: 0.82rem; color: var(--gv-text-muted); }
    .gv-qo-weights {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      button {
        padding: 4px 10px;
        border-radius: 6px;
        border: 1px solid var(--gv-border-strong);
        background: #fff;
        font-size: 0.76rem;
        cursor: pointer;
        &.selected { border-color: var(--gv-accent-primary); background: var(--gv-accent-soft); color: var(--gv-accent-primary); font-weight: 700; }
        &:disabled { opacity: 0.4; text-decoration: line-through; }
      }
    }
    .gv-qo-price {
      text-align: right;
      strong { font-size: 1.12rem; color: var(--gv-text-primary); }
      small { margin-left: 6px; color: var(--gv-text-muted); text-decoration: line-through; }
    }
    .gv-qo-sticky {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 58px;
      @media (min-width: 1024px) { bottom: 0; }
      z-index: 45;
      background: var(--gv-surface-dark);
      color: #fff;
      padding: 12px 0;
      box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.18);
      border-top: 2px solid var(--gv-accent-gold);
    }
    .gv-qo-sticky__inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      strong { display: block; font-size: 0.98rem; }
      span { font-size: 0.76rem; color: var(--gv-accent-amber); }
    }
    .gv-qo-sticky__btns { display: flex; gap: 8px; align-items: center; }
    .gv-wa-btn { color: #fff; border-color: rgba(255,255,255,0.4); &:hover { background: #1F7A4C; border-color: #1F7A4C; } }
  `]
})
export class QuickOrderComponent implements OnInit {
  private readonly storefront = inject(StorefrontService);
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  readonly i18n = inject(I18nService);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly activeCat = signal('');
  readonly loading = signal(true);
  readonly addingId = signal<string | null>(null);
  private readonly variantSelection = signal<Record<string, ProductVariant>>({});

  searchText = '';

  readonly filteredProducts = computed(() => {
    const cat = this.activeCat();
    const q = this.searchText.trim().toLowerCase();
    return this.products().filter((p) => {
      if (cat && p.categorySlug !== cat) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.shortDescription || '').toLowerCase().includes(q)) return false;
      return true;
    });
  });

  ngOnInit(): void {
    this.storefront.getCategories().subscribe((r) => this.categories.set(r.data || []));
    this.storefront.getProducts({ size: 50 }).subscribe({
      next: (r) => {
        this.products.set(r.data?.content || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getSelectedVariant(p: Product): ProductVariant | undefined {
    return this.variantSelection()[p.id] ?? p.variants.find((v) => v.defaultVariant && v.inStock) ?? p.variants[0];
  }

  selectVariant(productId: string, v: ProductVariant): void {
    this.variantSelection.update((m) => ({ ...m, [productId]: v }));
  }

  quickAdd(v: ProductVariant): void {
    this.addingId.set(v.id);
    this.cart.addItem(v.id, 1, false).subscribe({
      next: () => this.addingId.set(null),
      error: (err) => {
        this.addingId.set(null);
        this.toast.error(err?.error?.message || 'Unable to add item');
      }
    });
  }

  orderOnWhatsApp(): void {
    const c = this.cart.cart();
    if (!c || c.items.length === 0) return;
    const lines = c.items.map((i) => `• ${i.productName} (${i.variantLabel}) × ${i.quantity} = ₹${i.lineSubtotal}`);
    const text = `Vanakkam Gajendra Vilas! I would like to order:\n${lines.join('\n')}\nTotal: ₹${c.totalAmount}\nPlease confirm delivery/pickup.`;
    window.open(`https://wa.me/919345960019?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }
}
