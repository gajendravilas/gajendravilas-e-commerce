import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { AuthService } from '../../core/auth.service';
import { StorefrontService } from '../../core/storefront.service';
import { ToastService } from '../../core/toast.service';
import { DeliverySlot, Order, StoreLocation } from '../../core/models';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

@Component({
  selector: 'gv-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="gv-container gv-checkout">
      <span class="gv-eyebrow">SECURE CHECKOUT</span>
      <h1 class="gv-serif">Complete Your Order</h1>

      @if (confirmedOrder(); as order) {
        <div class="gv-card gv-confirm">
          <div class="gv-confirm__icon">✓</div>
          <span class="gv-eyebrow">ORDER CONFIRMED</span>
          <h2 class="gv-serif">Thank you, {{ order.customerName }}!</h2>
          <p>Your order <strong>{{ order.orderNumber }}</strong> has been received with status <strong>{{ order.status }}</strong>.</p>
          <div class="gv-confirm__meta">
            <div><span>Order Number</span><strong>{{ order.orderNumber }}</strong></div>
            <div><span>Payment Method</span><strong>{{ order.paymentMethod }} ({{ order.paymentStatus }})</strong></div>
            <div><span>Fulfillment</span><strong>{{ order.fulfillmentType }}</strong></div>
            <div><span>Total Amount</span><strong>₹{{ order.totalAmount | number:'1.2-2' }}</strong></div>
          </div>
          <div class="gv-confirm__actions">
            <a [routerLink]="['/track-order']" [queryParams]="{ order: order.orderNumber }" class="gv-btn gv-btn--dark gv-btn--pill">Track Order</a>
            <a routerLink="/products" class="gv-btn gv-btn--outline gv-btn--pill">Continue Shopping</a>
          </div>
        </div>
      } @else if (!cartService.cart() || cartService.cart()!.items.length === 0) {
        <div class="gv-card gv-confirm">
          <h3 class="gv-serif">Your bag is empty</h3>
          <a routerLink="/products" class="gv-btn gv-btn--dark gv-btn--pill">Browse Sweets & Snacks</a>
        </div>
      } @else {
        <div class="gv-checkout-grid">
          <form (ngSubmit)="placeOrder()" class="gv-checkout-form">
            <!-- Step 1: Customer Details -->
            <section class="gv-card gv-step">
              <h3>1. Customer Details</h3>
              <div class="gv-two-col">
                <div class="gv-field">
                  <label>Full Name *</label>
                  <input type="text" [(ngModel)]="form.customerName" name="customerName" required />
                </div>
                <div class="gv-field">
                  <label>Phone Number *</label>
                  <input type="tel" [(ngModel)]="form.customerPhone" name="customerPhone" required placeholder="+91 98765 43210" />
                </div>
              </div>
              <div class="gv-field">
                <label>Email Address *</label>
                <input type="email" [(ngModel)]="form.customerEmail" name="customerEmail" required />
              </div>
            </section>

            <!-- Step 2 & 3: Fulfillment & Address / Pickup Store -->
            <section class="gv-card gv-step">
              <h3>2. Delivery or Store Pickup</h3>
              <div class="gv-radio-row">
                <label [class.active]="form.fulfillmentType === 'DELIVERY'">
                  <input type="radio" [(ngModel)]="form.fulfillmentType" name="fulfillmentType" value="DELIVERY" />
                  <span>Home Delivery</span>
                </label>
                <label [class.active]="form.fulfillmentType === 'PICKUP'">
                  <input type="radio" [(ngModel)]="form.fulfillmentType" name="fulfillmentType" value="PICKUP" />
                  <span>Virudhunagar Store Pickup (Free)</span>
                </label>
              </div>

              @if (form.fulfillmentType === 'DELIVERY') {
                <div class="gv-tn-presets">
                  <span>Quick Tamil Nadu Cities:</span>
                  <button type="button" (click)="setCityPreset('Virudhunagar', '626001')">Virudhunagar (Same-Day)</button>
                  <button type="button" (click)="setCityPreset('Madurai', '625001')">Madurai</button>
                  <button type="button" (click)="setCityPreset('Chennai', '600001')">Chennai</button>
                  <button type="button" (click)="setCityPreset('Coimbatore', '641001')">Coimbatore</button>
                </div>
                <div class="gv-field">
                  <label>Street Address *</label>
                  <input type="text" [(ngModel)]="form.deliveryAddressLine1" name="addr1" required placeholder="Door No, Street Name" />
                </div>
                <div class="gv-field">
                  <label>Apartment / Landmark</label>
                  <input type="text" [(ngModel)]="form.deliveryAddressLine2" name="addr2" placeholder="Near temple / landmark" />
                </div>
                <div class="gv-three-col">
                  <div class="gv-field">
                    <label>City *</label>
                    <input type="text" [(ngModel)]="form.deliveryCity" name="city" required />
                  </div>
                  <div class="gv-field">
                    <label>State *</label>
                    <input type="text" [(ngModel)]="form.deliveryState" name="state" required />
                  </div>
                  <div class="gv-field">
                    <label>Pincode *</label>
                    <input type="text" [(ngModel)]="form.deliveryPincode" name="pincode" required maxlength="6" (blur)="checkZone()" />
                  </div>
                </div>
                @if (zoneInfo(); as zi) {
                  <p class="gv-zone-msg" [class.ok]="zi.serviceable">
                    {{ zi.serviceable ? ('✓ Serviceable: ' + zi.areaName + ' • Delivery ₹' + zi.deliveryFee + ' (Free above ₹' + zi.freeDeliveryThreshold + ')') : zi.message }}
                  </p>
                }
              } @else {
                <div class="gv-field">
                  <label>Select Virudhunagar Branch *</label>
                  <select [(ngModel)]="form.storeId" name="storeId" required>
                    @for (s of stores(); track s.id) {
                      <option [value]="s.id">{{ s.name }} — {{ s.addressLine1 }} ({{ s.openingHours }})</option>
                    }
                  </select>
                </div>
              }
            </section>

            <!-- Step 4: Delivery Date & Slot -->
            <section class="gv-card gv-step">
              <h3>3. Preferred Date & Time Slot</h3>
              <div class="gv-two-col">
                <div class="gv-field">
                  <label>Date</label>
                  <input type="date" [(ngModel)]="form.deliveryDate" name="deliveryDate" [min]="todayIso" />
                </div>
                <div class="gv-field">
                  <label>Time Slot</label>
                  <select [(ngModel)]="form.deliverySlotLabel" name="deliverySlot">
                    @for (sl of slots(); track sl.id) {
                      <option [value]="sl.label">{{ sl.label }}</option>
                    }
                  </select>
                </div>
              </div>
              <div class="gv-field">
                <label>Gift Note / Special Instructions (Optional)</label>
                <textarea [(ngModel)]="form.specialInstructions" name="notes" rows="2" placeholder="Gift wrap message or delivery instructions"></textarea>
              </div>
            </section>

            <!-- Step 5: Payment Selection -->
            <section class="gv-card gv-step">
              <h3>4. Payment Method</h3>
              <div class="gv-radio-row">
                <label [class.active]="form.paymentMethod === 'RAZORPAY'">
                  <input type="radio" [(ngModel)]="form.paymentMethod" name="paymentMethod" value="RAZORPAY" />
                  <span>GPay / PhonePe / UPI / Cards (Razorpay)</span>
                </label>
                @if (codEnabled()) {
                  <label [class.active]="form.paymentMethod === 'COD'">
                    <input type="radio" [(ngModel)]="form.paymentMethod" name="paymentMethod" value="COD" />
                    <span>Cash on Delivery</span>
                  </label>
                }
              </div>
            </section>

            @if (cartService.cart() && cartService.cart()!.subtotal < (cartService.cart()!.minOrderAmount || 500)) {
              <div style="background: var(--gv-warning-bg); color: var(--gv-warning); border: 1px solid #F2D08B; padding: 12px 16px; border-radius: 10px; margin-bottom: 14px; font-size: 0.86rem;">
                <strong>Minimum Order ₹{{ (cartService.cart()!.minOrderAmount || 500) | number:'1.0-0' }} Required:</strong>
                Please add ₹{{ ((cartService.cart()!.minOrderAmount || 500) - cartService.cart()!.subtotal) | number:'1.0-0' }} more to your bag to place an order.
                <a routerLink="/quick-order" style="color: var(--gv-accent-primary); font-weight: 700; margin-left: 8px;">Add items →</a>
              </div>
            }

            <button
              type="submit"
              class="gv-btn gv-btn--primary gv-btn--pill gv-btn--block"
              [disabled]="submitting() || (cartService.cart() != null && cartService.cart()!.subtotal < (cartService.cart()!.minOrderAmount || 500))"
            >
              {{ submitting() ? 'Processing Secure Order...' : (form.paymentMethod === 'RAZORPAY' ? 'Pay Securely with Razorpay →' : 'Place Order (Cash on Delivery) →') }}
            </button>
          </form>

          <!-- Order Summary -->
          @let c = cartService.cart()!;
          <aside class="gv-card gv-summary">
            <h3 class="gv-serif">Order Summary ({{ c.totalItemCount }} items)</h3>
            @for (item of c.items; track item.id) {
              <div class="gv-sum-item">
                <span>{{ item.productName }} ({{ item.variantLabel }}) × {{ item.quantity }}</span>
                <strong>₹{{ item.lineSubtotal | number:'1.2-2' }}</strong>
              </div>
            }
            <hr />
            <div class="gv-line"><span>Subtotal</span><span>₹{{ c.subtotal | number:'1.2-2' }}</span></div>
            @if (c.discountAmount > 0) {
              <div class="gv-line gv-green"><span>Discount ({{ c.couponCode }})</span><span>−₹{{ c.discountAmount | number:'1.2-2' }}</span></div>
            }
            <div class="gv-line"><span>GST</span><span>₹{{ c.taxAmount | number:'1.2-2' }}</span></div>
            <div class="gv-line"><span>Delivery</span><span>{{ form.fulfillmentType === 'PICKUP' ? 'FREE (Pickup)' : (c.estimatedDeliveryCharge === 0 ? 'FREE' : '₹' + c.estimatedDeliveryCharge) }}</span></div>
            <div class="gv-line gv-grand"><span>Total Payable</span><span>₹{{ c.totalAmount | number:'1.2-2' }}</span></div>
            <p class="gv-sec-note">All prices and totals are verified server-side. No card credentials are stored on our servers.</p>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .gv-checkout { padding-top: 28px; padding-bottom: 64px; h1 { margin: 6px 0 24px; } }
    .gv-checkout-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      @media (min-width: 920px) { grid-template-columns: 1.45fr 0.85fr; align-items: start; }
    }
    .gv-step { padding: 22px; margin-bottom: 18px; h3 { margin: 0 0 16px; font-size: 1.15rem; } }
    .gv-two-col { display: grid; grid-template-columns: 1fr; gap: 12px; @media (min-width: 600px) { grid-template-columns: 1fr 1fr; } }
    .gv-three-col { display: grid; grid-template-columns: 1fr; gap: 12px; @media (min-width: 600px) { grid-template-columns: 1fr 1fr 1fr; } }
    .gv-radio-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
      margin-bottom: 16px;
      @media (min-width: 600px) { grid-template-columns: 1fr 1fr; }
      label {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border: 1.5px solid var(--gv-border-strong);
        border-radius: var(--gv-radius-md);
        cursor: pointer;
        font-size: 0.86rem;
        font-weight: 600;
        &.active { border-color: var(--gv-accent-primary); background: var(--gv-accent-soft); }
      }
    }
    .gv-tn-presets {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-bottom: 14px;
      span { font-size: 0.76rem; color: var(--gv-text-muted); font-weight: 600; }
      button {
        padding: 4px 10px;
        border-radius: var(--gv-radius-pill);
        border: 1px solid var(--gv-border-strong);
        background: var(--gv-bg-cream);
        font-size: 0.74rem;
        font-weight: 600;
        color: var(--gv-text-primary);
        cursor: pointer;
        &:hover { border-color: var(--gv-accent-primary); color: var(--gv-accent-primary); }
      }
    }
    .gv-zone-msg { font-size: 0.8rem; color: var(--gv-warning); margin: 4px 0 0; &.ok { color: var(--gv-success); } }
    .gv-summary { padding: 22px; h3 { margin-bottom: 14px; } hr { border: none; border-top: 1px solid var(--gv-border-hairline); margin: 14px 0; } }
    .gv-sum-item { display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 8px; gap: 12px; }
    .gv-line { display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 8px; }
    .gv-green { color: var(--gv-success); }
    .gv-grand { font-weight: 700; font-size: 1.1rem; padding-top: 10px; border-top: 1px solid var(--gv-border-hairline); }
    .gv-sec-note { font-size: 0.76rem; color: var(--gv-text-muted); margin-top: 14px; }
    .gv-confirm {
      max-width: 620px;
      margin: 24px auto;
      padding: 40px 28px;
      text-align: center;
      &__icon {
        width: 60px; height: 60px; border-radius: 50%; margin: 0 auto 14px;
        background: var(--gv-success-bg); color: var(--gv-success);
        display: flex; align-items: center; justify-content: center; font-size: 1.6rem; font-weight: 700;
      }
      &__meta {
        display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; text-align: left;
        background: var(--gv-bg-canvas); padding: 16px; border-radius: var(--gv-radius-md); margin: 20px 0;
        span { display: block; font-size: 0.75rem; color: var(--gv-text-muted); }
      }
      &__actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  readonly cartService = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly storefront = inject(StorefrontService);
  private readonly toast = inject(ToastService);

  readonly stores = signal<StoreLocation[]>([]);
  readonly slots = signal<DeliverySlot[]>([]);
  readonly zoneInfo = signal<any>(null);
  readonly submitting = signal(false);
  readonly confirmedOrder = signal<Order | null>(null);

  readonly todayIso = new Date().toISOString().split('T')[0];

  form = {
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    fulfillmentType: 'DELIVERY',
    storeId: '',
    deliveryAddressLine1: '',
    deliveryAddressLine2: '',
    deliveryCity: 'Virudhunagar',
    deliveryState: 'Tamil Nadu',
    deliveryPincode: '626001',
    deliveryDate: this.todayIso,
    deliverySlotLabel: '',
    specialInstructions: '',
    paymentMethod: 'RAZORPAY'
  };

  codEnabled(): boolean {
    return this.storefront.settings()['checkout.cod_enabled'] !== 'false';
  }

  ngOnInit(): void {
    this.cartService.refreshCart().subscribe();
    const u = this.auth.user();
    if (u) {
      this.form.customerName = u.fullName;
      this.form.customerEmail = u.email;
      this.form.customerPhone = u.phone || '';
    }
    this.storefront.getStores().subscribe((r) => {
      const list = r.data || [];
      this.stores.set(list);
      if (list.length) this.form.storeId = list[0].id;
    });
    this.storefront.getDeliverySlots().subscribe((r) => {
      const list = r.data || [];
      this.slots.set(list);
      if (list.length) this.form.deliverySlotLabel = list[0].label;
    });
  }

  checkZone(): void {
    if (this.form.deliveryPincode?.length === 6) {
      this.storefront.checkPincode(this.form.deliveryPincode).subscribe((r) => this.zoneInfo.set(r.data));
    }
  }

  setCityPreset(city: string, pincode: string): void {
    this.form.deliveryCity = city;
    this.form.deliveryState = 'Tamil Nadu';
    this.form.deliveryPincode = pincode;
    this.checkZone();
  }

  placeOrder(): void {
    this.submitting.set(true);
    const idempotencyKey = crypto.randomUUID ? crypto.randomUUID() : `ord-${Date.now()}`;
    const payload = {
      ...this.form,
      couponCode: this.cartService.cart()?.couponCode || undefined
    };

    this.storefront.checkout(payload, idempotencyKey).subscribe({
      next: (res) => {
        const data = res.data;
        if (data.order.paymentMethod === 'COD') {
          this.submitting.set(false);
          this.confirmedOrder.set(data.order);
          this.cartService.refreshCart().subscribe();
          this.toast.success('Order confirmed!');
          return;
        }
        this.openRazorpay(data);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err?.error?.message || 'Unable to place order');
      }
    });
  }

  private openRazorpay(data: any): void {
    if (window.Razorpay && data.razorpayKeyId && !data.razorpayKeyId.includes('_dev')) {
      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amountInPaise,
        currency: data.currency || 'INR',
        name: 'Gajendra Vilas – Raja Sweets & Snacks',
        description: `Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: data.order.customerName,
          email: data.order.customerEmail,
          contact: data.order.customerPhone
        },
        theme: { color: '#C24C19' },
        handler: (response: any) => {
          this.storefront.verifyPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          }).subscribe({
            next: (v) => {
              this.submitting.set(false);
              this.confirmedOrder.set(v.data);
              this.cartService.refreshCart().subscribe();
              this.toast.success('Payment verified and order confirmed!');
            },
            error: (err) => {
              this.submitting.set(false);
              this.toast.error(err?.error?.message || 'Payment verification failed');
            }
          });
        },
        modal: {
          ondismiss: () => {
            this.submitting.set(false);
            this.toast.show('Payment cancelled. Your order is saved as PAYMENT_PENDING.', 'info');
          }
        }
      });
      rzp.open();
    } else {
      // Sandbox keys not configured live — show order created in PAYMENT_PENDING with tracking
      this.submitting.set(false);
      this.confirmedOrder.set(data.order);
      this.cartService.refreshCart().subscribe();
      this.toast.show('Order created (awaiting Razorpay sandbox credentials for live capture).', 'info');
    }
  }
}
