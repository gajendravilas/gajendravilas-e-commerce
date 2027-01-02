import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'gv-cart-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="gv-container gv-cart-page">
      <span class="gv-eyebrow">YOUR SELECTION</span>
      <h1 class="gv-serif">Shopping Bag</h1>

      @if (!cartService.cart() || cartService.cart()!.items.length === 0) {
        <div class="gv-card gv-empty-state">
          <h3 class="gv-serif">Your shopping bag is currently empty</h3>
          <p>Browse our freshly crafted Virudhunagar sweets, halwa, and crunchy savouries.</p>
          <a routerLink="/products" class="gv-btn gv-btn--dark gv-btn--pill">Explore Collection</a>
        </div>
      } @else {
        @let c = cartService.cart()!;
        <div class="gv-cart-grid">
          <div class="gv-card gv-cart-list">
            @for (item of c.items; track item.id) {
              <div class="gv-row">
                <img [src]="item.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png'" [alt]="item.productName" />
                <div class="gv-row__main">
                  <a [routerLink]="['/product', item.productSlug]" class="gv-row__title">{{ item.productName }}</a>
                  <span class="gv-row__meta">{{ item.variantLabel }} • SKU: {{ item.sku }} • ₹{{ item.unitPrice | number:'1.0-0' }} each</span>
                </div>
                <div class="gv-qty">
                  <button (click)="update(item.id, item.quantity - 1)">−</button>
                  <span>{{ item.quantity }}</span>
                  <button (click)="update(item.id, item.quantity + 1)">+</button>
                </div>
                <strong class="gv-row__total">₹{{ item.lineSubtotal | number:'1.2-2' }}</strong>
                <button class="gv-del" (click)="cartService.removeItem(item.id).subscribe()">✕</button>
              </div>
            }
          </div>

          <aside class="gv-card gv-summary">
            <h3 class="gv-serif">Order Summary</h3>
            <div class="gv-coupon-row">
              <input type="text" [(ngModel)]="coupon" placeholder="Coupon code (e.g. GV1978)" />
              <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="applyCoupon()">Apply</button>
            </div>
            <div class="gv-line"><span>Subtotal</span><span>₹{{ c.subtotal | number:'1.2-2' }}</span></div>
            @if (c.discountAmount > 0) {
              <div class="gv-line gv-green"><span>Discount ({{ c.couponCode }})</span><span>−₹{{ c.discountAmount | number:'1.2-2' }}</span></div>
            }
            <div class="gv-line"><span>Estimated GST</span><span>₹{{ c.taxAmount | number:'1.2-2' }}</span></div>
            <div class="gv-line"><span>Estimated Delivery</span><span>{{ c.estimatedDeliveryCharge === 0 ? 'FREE' : ('₹' + (c.estimatedDeliveryCharge | number:'1.2-2')) }}</span></div>
            <div class="gv-line gv-grand"><span>Payable Total</span><span>₹{{ c.totalAmount | number:'1.2-2' }}</span></div>
            @if (c.subtotal < (c.minOrderAmount || 500)) {
              <p style="background: var(--gv-warning-bg); color: var(--gv-warning); padding: 10px 12px; border-radius: 8px; font-size: 0.82rem; margin: 12px 0 0;">
                Minimum order is <strong>₹{{ (c.minOrderAmount || 500) | number:'1.0-0' }}</strong>. Add ₹{{ ((c.minOrderAmount || 500) - c.subtotal) | number:'1.0-0' }} more to proceed.
              </p>
              <a routerLink="/quick-order" class="gv-btn gv-btn--dark gv-btn--pill gv-btn--block" style="margin-top: 12px;">
                Add More Items →
              </a>
            } @else {
              <a routerLink="/checkout" class="gv-btn gv-btn--primary gv-btn--pill gv-btn--block" style="margin-top: 16px;">
                Proceed to Checkout →
              </a>
            }
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .gv-cart-page { padding-top: 32px; padding-bottom: 64px; h1 { margin: 6px 0 24px; } }
    .gv-empty-state { padding: 56px 24px; text-align: center; }
    .gv-cart-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      @media (min-width: 900px) { grid-template-columns: 1.5fr 0.85fr; align-items: start; }
    }
    .gv-cart-list { padding: 12px 20px; }
    .gv-row {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 0;
      border-bottom: 1px solid var(--gv-border-hairline);
      flex-wrap: wrap;
      &:last-child { border-bottom: none; }
      img { width: 70px; height: 70px; border-radius: var(--gv-radius-sm); object-fit: cover; }
      &__main { flex: 1; min-width: 160px; }
      &__title { font-weight: 600; display: block; color: var(--gv-text-primary); }
      &__meta { font-size: 0.8rem; color: var(--gv-text-muted); }
      &__total { min-width: 82px; text-align: right; }
    }
    .gv-qty {
      display: inline-flex;
      border: 1px solid var(--gv-border-strong);
      border-radius: var(--gv-radius-pill);
      button { border: none; background: transparent; width: 30px; height: 30px; cursor: pointer; }
      span { padding: 4px 10px; font-weight: 600; font-size: 0.85rem; }
    }
    .gv-del { border: none; background: transparent; color: var(--gv-text-muted); cursor: pointer; }
    .gv-summary { padding: 22px; h3 { margin-bottom: 16px; } }
    .gv-coupon-row { display: flex; gap: 8px; margin-bottom: 16px; input { flex: 1; padding: 9px 12px; border: 1px solid var(--gv-border-strong); border-radius: var(--gv-radius-sm); } }
    .gv-line { display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 8px; }
    .gv-green { color: var(--gv-success); }
    .gv-grand { padding-top: 12px; border-top: 1px solid var(--gv-border-hairline); font-weight: 700; font-size: 1.08rem; }
  `]
})
export class CartPageComponent implements OnInit {
  readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  coupon = '';

  ngOnInit(): void {
    this.cartService.refreshCart().subscribe();
  }

  update(itemId: string, qty: number): void {
    this.cartService.updateItem(itemId, qty).subscribe({
      error: (err) => this.toast.error(err?.error?.message || 'Unable to update quantity')
    });
  }

  applyCoupon(): void {
    this.cartService.applyCoupon(this.coupon.trim()).subscribe({
      error: (err) => this.toast.error(err?.error?.message || 'Invalid coupon')
    });
  }
}
