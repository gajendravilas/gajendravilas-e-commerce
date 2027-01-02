import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../core/cart.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'gv-cart-drawer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (cartService.drawerOpen()) {
      <div class="gv-cart-backdrop" (click)="cartService.closeDrawer()"></div>
      <aside class="gv-cart-drawer" aria-label="Shopping Bag">
        <div class="gv-cart-drawer__head">
          <div>
            <h3 class="gv-serif">Your Shopping Bag</h3>
            @if (cartService.cart(); as c) {
              @if (c.subtotal >= c.freeDeliveryThreshold) {
                <p class="gv-free-msg">Unlocked Free Delivery!</p>
              } @else {
                <p class="gv-free-msg">Add ₹{{ (c.freeDeliveryThreshold - c.subtotal) | number:'1.0-0' }} more for free delivery</p>
              }
            }
          </div>
          <button class="gv-close-btn" (click)="cartService.closeDrawer()" aria-label="Close bag">✕</button>
        </div>

        <div class="gv-cart-drawer__body">
          @if (!cartService.cart() || cartService.cart()!.items.length === 0) {
            <div class="gv-empty-bag">
              <div class="gv-empty-bag__icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              </div>
              <h4 class="gv-serif">Your bag is empty</h4>
              <p>Explore our freshly prepared Virudhunagar sweets, ghee specialities, and crunchy savouries.</p>
              <a routerLink="/products" (click)="cartService.closeDrawer()" class="gv-btn gv-btn--dark gv-btn--pill">
                Explore Best Sellers
              </a>
            </div>
          } @else {
            @for (item of cartService.cart()!.items; track item.id) {
              <div class="gv-cart-item">
                <img [src]="item.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png'" [alt]="item.productName" />
                <div class="gv-cart-item__info">
                  <div class="gv-cart-item__top">
                    <a [routerLink]="['/product', item.productSlug]" (click)="cartService.closeDrawer()" class="gv-cart-item__name">{{ item.productName }}</a>
                    <button class="gv-remove-btn" (click)="remove(item.id)" aria-label="Remove item">✕</button>
                  </div>
                  <span class="gv-cart-item__variant">{{ item.variantLabel }} • ₹{{ item.unitPrice | number:'1.0-0' }}</span>
                  <div class="gv-cart-item__bottom">
                    <div class="gv-qty">
                      <button (click)="changeQty(item.id, item.quantity - 1)">−</button>
                      <span>{{ item.quantity }}</span>
                      <button (click)="changeQty(item.id, item.quantity + 1)">+</button>
                    </div>
                    <strong>₹{{ item.lineSubtotal | number:'1.0-0' }}</strong>
                  </div>
                </div>
              </div>
            }
          }
        </div>

        @if (cartService.cart(); as c) {
          @if (c.items.length > 0) {
            <div class="gv-cart-drawer__foot">
              <div class="gv-coupon-row">
                <input type="text" [(ngModel)]="couponInput" placeholder="PROMO CODE (E.G. GV1978)" />
                <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="applyCoupon()" [disabled]="applyingCoupon()">Apply</button>
              </div>
              @if (c.couponCode) {
                <div class="gv-coupon-applied">
                  <span>Applied: <strong>{{ c.couponCode }}</strong> (−₹{{ c.discountAmount | number:'1.2-2' }})</span>
                  <button (click)="clearCoupon()">Remove</button>
                </div>
              }

              <div class="gv-totals">
                <div><span>Subtotal</span><span>₹{{ c.subtotal | number:'1.2-2' }}</span></div>
                @if (c.discountAmount > 0) {
                  <div class="gv-discount"><span>Discount</span><span>−₹{{ c.discountAmount | number:'1.2-2' }}</span></div>
                }
                <div><span>Estimated GST</span><span>₹{{ c.taxAmount | number:'1.2-2' }}</span></div>
                <div><span>Delivery</span><span>{{ c.estimatedDeliveryCharge === 0 ? 'FREE' : ('₹' + (c.estimatedDeliveryCharge | number:'1.2-2')) }}</span></div>
                <div class="gv-totals__grand"><span>Total</span><span>₹{{ c.totalAmount | number:'1.2-2' }}</span></div>
              </div>

              @if (c.subtotal < (c.minOrderAmount || 500)) {
                <div class="gv-min-warn">
                  Minimum order is <strong>₹{{ (c.minOrderAmount || 500) | number:'1.0-0' }}</strong>. Add <strong>₹{{ ((c.minOrderAmount || 500) - c.subtotal) | number:'1.0-0' }}</strong> more to checkout.
                </div>
              }

              <button
                class="gv-btn gv-btn--dark gv-btn--pill gv-btn--block"
                [disabled]="c.subtotal < (c.minOrderAmount || 500)"
                (click)="goToCheckout()"
              >
                {{ c.subtotal < (c.minOrderAmount || 500) ? ('Minimum Order ₹' + ((c.minOrderAmount || 500) | number:'1.0-0')) : 'Proceed to Checkout →' }}
              </button>
              <button type="button" class="gv-btn gv-btn--outline gv-btn--pill gv-btn--block gv-wa-bag-btn" (click)="orderOnWhatsApp()">
                Order This Bag on WhatsApp
              </button>
              <a routerLink="/cart" (click)="cartService.closeDrawer()" class="gv-view-bag-link">View Full Bag</a>
            </div>
          }
        }
      </aside>
    }
  `,
  styles: [`
    .gv-cart-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(29, 18, 13, 0.5);
      backdrop-filter: blur(2px);
      z-index: 80;
    }
    .gv-cart-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(90vw, 410px);
      background: var(--gv-bg-canvas);
      z-index: 90;
      display: flex;
      flex-direction: column;
      box-shadow: var(--gv-shadow-lg);
    }
    .gv-cart-drawer__head {
      padding: 20px;
      background: #fff;
      border-bottom: 1px solid var(--gv-border-hairline);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      h3 { margin: 0 0 4px; font-size: 1.35rem; }
    }
    .gv-free-msg {
      margin: 0;
      font-size: 0.78rem;
      color: var(--gv-accent-primary);
      font-weight: 500;
    }
    .gv-close-btn {
      border: none;
      background: var(--gv-surface-tint);
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
    }
    .gv-cart-drawer__body {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px;
    }
    .gv-empty-bag {
      text-align: center;
      padding: 48px 16px;
      .gv-empty-bag__icon {
        width: 64px;
        height: 64px;
        margin: 0 auto 16px;
        border-radius: 50%;
        background: var(--gv-accent-soft);
        color: var(--gv-accent-primary);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      h4 { font-size: 1.25rem; margin-bottom: 8px; }
      p { font-size: 0.88rem; color: var(--gv-text-muted); margin-bottom: 20px; }
    }
    .gv-cart-item {
      display: flex;
      gap: 12px;
      padding: 12px;
      background: #fff;
      border: 1px solid var(--gv-border-hairline);
      border-radius: var(--gv-radius-md);
      margin-bottom: 12px;
      img {
        width: 68px;
        height: 68px;
        border-radius: var(--gv-radius-sm);
        object-fit: cover;
        background: var(--gv-bg-cream);
      }
    }
    .gv-cart-item__info { flex: 1; min-width: 0; }
    .gv-cart-item__top {
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }
    .gv-cart-item__name {
      font-weight: 600;
      font-size: 0.88rem;
      color: var(--gv-text-primary);
    }
    .gv-remove-btn {
      border: none;
      background: transparent;
      color: var(--gv-text-muted);
      cursor: pointer;
    }
    .gv-cart-item__variant {
      display: block;
      font-size: 0.78rem;
      color: var(--gv-text-muted);
      margin: 4px 0 8px;
    }
    .gv-cart-item__bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .gv-qty {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--gv-border-strong);
      border-radius: var(--gv-radius-pill);
      overflow: hidden;
      button {
        border: none;
        background: transparent;
        width: 28px;
        height: 26px;
        cursor: pointer;
        font-weight: 600;
      }
      span { padding: 0 8px; font-size: 0.82rem; font-weight: 600; }
    }
    .gv-cart-drawer__foot {
      padding: 16px 20px 20px;
      background: #fff;
      border-top: 1px solid var(--gv-border-hairline);
    }
    .gv-coupon-row {
      display: flex;
      gap: 8px;
      margin-bottom: 10px;
      input {
        flex: 1;
        padding: 9px 12px;
        border: 1px solid var(--gv-border-strong);
        border-radius: var(--gv-radius-sm);
        font-size: 0.8rem;
        text-transform: uppercase;
      }
    }
    .gv-coupon-applied {
      display: flex;
      justify-content: space-between;
      font-size: 0.78rem;
      color: var(--gv-success);
      margin-bottom: 10px;
      button { border: none; background: transparent; color: var(--gv-danger); cursor: pointer; font-weight: 600; }
    }
    .gv-totals {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.85rem;
      margin-bottom: 14px;
      > div { display: flex; justify-content: space-between; }
    }
    .gv-discount { color: var(--gv-success); }
    .gv-totals__grand {
      padding-top: 8px;
      border-top: 1px solid var(--gv-border-hairline);
      font-size: 1rem;
      font-weight: 700;
      color: var(--gv-text-primary);
    }
    .gv-min-warn {
      background: var(--gv-warning-bg);
      color: var(--gv-warning);
      border: 1px solid #F2D08B;
      border-radius: var(--gv-radius-sm);
      padding: 8px 12px;
      font-size: 0.78rem;
      margin-bottom: 10px;
      text-align: center;
    }
    .gv-wa-bag-btn {
      margin-top: 8px;
      border-color: #1F7A4C;
      color: #1F7A4C;
      &:hover { background: #ECFDF3; }
    }
    .gv-view-bag-link {
      display: block;
      text-align: center;
      margin-top: 10px;
      font-size: 0.82rem;
      color: var(--gv-text-muted);
      text-decoration: underline;
    }
  `]
})
export class CartDrawerComponent {
  readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  couponInput = '';
  readonly applyingCoupon = signal(false);

  changeQty(itemId: string, qty: number): void {
    this.cartService.updateItem(itemId, qty).subscribe({
      error: (err) => this.toast.error(err?.error?.message || 'Unable to update quantity')
    });
  }

  remove(itemId: string): void {
    this.cartService.removeItem(itemId).subscribe();
  }

  applyCoupon(): void {
    if (!this.couponInput.trim()) return;
    this.applyingCoupon.set(true);
    this.cartService.applyCoupon(this.couponInput.trim()).subscribe({
      next: () => this.applyingCoupon.set(false),
      error: (err) => {
        this.applyingCoupon.set(false);
        this.toast.error(err?.error?.message || 'Invalid coupon code');
      }
    });
  }

  clearCoupon(): void {
    this.couponInput = '';
    this.cartService.applyCoupon('').subscribe();
  }

  goToCheckout(): void {
    this.cartService.closeDrawer();
    this.router.navigate(['/checkout']);
  }

  orderOnWhatsApp(): void {
    const c = this.cartService.cart();
    if (!c || c.items.length === 0) return;
    const lines = c.items.map((i) => `• ${i.productName} (${i.variantLabel}) × ${i.quantity} = ₹${i.lineSubtotal}`);
    const couponLine = c.couponCode ? `\nCoupon: ${c.couponCode} (−₹${c.discountAmount})` : '';
    const msg = `Vanakkam Gajendra Vilas! I would like to place this order:\n${lines.join('\n')}${couponLine}\nEstimated Total: ₹${c.totalAmount}\nPlease confirm delivery/pickup.`;
    window.open(`https://wa.me/919345960019?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }
}
