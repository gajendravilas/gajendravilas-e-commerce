import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { StorefrontService } from '../../core/storefront.service';
import { Order, StoreLocation } from '../../core/models';

@Component({
  selector: 'gv-stores-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gv-container gv-page">
      <span class="gv-eyebrow">VIRUDHUNAGAR • SINCE 1978</span>
      <h1 class="gv-serif">Our Store Locations</h1>
      <p class="gv-lead">Visit any of our 4 iconic sweet shops in Virudhunagar, open everyday from 9:00 AM to 9:30 PM.</p>

      <div class="gv-sgrid">
        @for (s of stores(); track s.id) {
          <div class="gv-card gv-scard">
            @if (s.imageUrl) { <img [src]="s.imageUrl" [alt]="s.name" /> }
            <div class="gv-scard__body">
              <span class="gv-badge gv-badge--gold">{{ s.code }}</span>
              <h3 class="gv-serif">{{ s.name }}</h3>
              <p>{{ s.addressLine1 }}<br/>{{ s.city }}, {{ s.state }} – {{ s.pincode }}</p>
              <p><strong>Phone:</strong> {{ s.phone }}<br/><strong>Hours:</strong> {{ s.openingHours }}</p>
              <div class="gv-scard__tags">
                @if (s.pickupEnabled) { <span class="gv-badge gv-badge--success">Store Pickup Available</span> }
                @if (s.deliveryEnabled) { <span class="gv-badge gv-badge--neutral">Local Delivery ({{ s.deliveryRadiusKm }} km)</span> }
              </div>
              @if (s.googleMapsUrl) {
                <a [href]="s.googleMapsUrl" target="_blank" rel="noopener" class="gv-btn gv-btn--dark gv-btn--sm" style="margin-top: 12px;">
                  Open in Google Maps →
                </a>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .gv-page { padding: 36px 20px 64px; h1 { margin: 6px 0 8px; } }
    .gv-lead { color: var(--gv-text-muted); margin-bottom: 28px; }
    .gv-sgrid { display: grid; grid-template-columns: 1fr; gap: 22px; @media (min-width: 768px) { grid-template-columns: repeat(2, 1fr); } }
    .gv-scard { overflow: hidden; img { width: 100%; height: 220px; object-fit: cover; } &__body { padding: 20px; h3 { margin: 10px 0 8px; } p { font-size: 0.88rem; margin: 0 0 10px; } } &__tags { display: flex; gap: 8px; flex-wrap: wrap; } }
  `]
})
export class StoresPageComponent implements OnInit {
  private readonly storefront = inject(StorefrontService);
  readonly stores = signal<StoreLocation[]>([]);
  ngOnInit(): void {
    this.storefront.getStores().subscribe((r) => this.stores.set(r.data || []));
  }
}

@Component({
  selector: 'gv-track-order-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="gv-container gv-track">
      <span class="gv-eyebrow">LIVE ORDER TRACKING</span>
      <h1 class="gv-serif">Track Your Gajendra Vilas Order</h1>
      <form (ngSubmit)="track()" class="gv-track-form">
        <input type="text" [(ngModel)]="orderNumber" name="orderNumber" placeholder="Enter Order Number (e.g. GV-20261229-XXXXXX)" required />
        <button type="submit" class="gv-btn gv-btn--dark gv-btn--pill">Track Order</button>
      </form>

      @if (error()) { <p class="gv-err">{{ error() }}</p> }

      @if (order(); as o) {
        <div class="gv-card gv-track-card">
          <div class="gv-track-head">
            <div>
              <h3 class="gv-serif">{{ o.orderNumber }}</h3>
              <p>{{ o.customerName }} • {{ o.fulfillmentType }} • Payment: {{ o.paymentMethod }} ({{ o.paymentStatus }})</p>
            </div>
            <span class="gv-badge gv-badge--gold">{{ o.status }}</span>
          </div>

          <h4>Status Timeline</h4>
          <ol class="gv-timeline">
            @for (h of o.statusHistory; track h.createdAt) {
              <li>
                <strong>{{ h.toStatus }}</strong>
                <span>{{ h.createdAt | date:'medium' }}</span>
                @if (h.note) { <p>{{ h.note }}</p> }
              </li>
            }
          </ol>

          <h4>Items</h4>
          @for (i of o.items; track i.id) {
            <div class="gv-titem">
              <span>{{ i.productName }} ({{ i.variantLabel }}) × {{ i.quantity }}</span>
              <strong>₹{{ i.lineTotal | number:'1.2-2' }}</strong>
            </div>
          }
          <div class="gv-ttotal"><span>Total</span><strong>₹{{ o.totalAmount | number:'1.2-2' }}</strong></div>
        </div>
      }
    </div>
  `,
  styles: [`
    .gv-track { padding: 36px 20px 64px; max-width: 760px; h1 { margin: 6px 0 20px; } }
    .gv-track-form { display: flex; gap: 10px; margin-bottom: 24px; input { flex: 1; padding: 12px 16px; border: 1px solid var(--gv-border-strong); border-radius: var(--gv-radius-pill); } }
    .gv-err { color: var(--gv-danger); }
    .gv-track-card { padding: 24px; }
    .gv-track-head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--gv-border-hairline); padding-bottom: 14px; margin-bottom: 18px; }
    .gv-timeline { list-style: none; padding: 0 0 0 18px; border-left: 2px solid var(--gv-accent-gold); li { margin-bottom: 14px; span { margin-left: 10px; font-size: 0.78rem; color: var(--gv-text-muted); } p { margin: 4px 0 0; font-size: 0.84rem; } } }
    .gv-titem, .gv-ttotal { display: flex; justify-content: space-between; padding: 6px 0; font-size: 0.9rem; }
    .gv-ttotal { border-top: 1px solid var(--gv-border-hairline); margin-top: 8px; padding-top: 12px; font-size: 1.05rem; }
  `]
})
export class TrackOrderPageComponent implements OnInit {
  private readonly storefront = inject(StorefrontService);
  private readonly route = inject(ActivatedRoute);

  orderNumber = '';
  readonly order = signal<Order | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap.get('order');
    if (q) {
      this.orderNumber = q;
      this.track();
    }
  }

  track(): void {
    if (!this.orderNumber.trim()) return;
    this.error.set(null);
    this.storefront.trackOrder(this.orderNumber.trim()).subscribe({
      next: (r) => this.order.set(r.data),
      error: (err) => {
        this.order.set(null);
        this.error.set(err?.error?.message || 'Order not found');
      }
    });
  }
}

@Component({
  selector: 'gv-about-page',
  standalone: true,
  template: `
    <div class="gv-container" style="padding: 40px 20px 72px; max-width: 860px;">
      <span class="gv-eyebrow">EST. 1978 • VIRUDHUNAGAR, TAMIL NADU</span>
      <h1 class="gv-serif" style="font-size: 2.4rem; margin: 8px 0 18px;">The Heritage of Gajendra Vilas</h1>
      <img src="https://www.gajendravilas.com/assets/storefront_exterior.jpg" alt="Gajendra Vilas Virudhunagar Storefront" style="border-radius: 18px; margin-bottom: 24px; width: 100%; max-height: 380px; object-fit: cover;" />
      <p style="line-height: 1.8;">Welcome to Gajendra Vilas Sweets, where every sweet, savoury, and bakery delight carries the warmth of tradition and the joy of sharing. Our journey began in 1978 with a simple dream — to preserve our family's cherished recipes and bring authentic, native flavors to every home, making each celebration a memorable milestone of Tamil heritage.</p>
      <p style="line-height: 1.8;">Every confection in our catalog is crafted by master artisans who follow time-honored techniques passed down through generations. Located near the historic Old Mariamman Temple in Virudhunagar, we pride ourselves on utilizing pure cow's ghee, native ingredients sourced from local farms, and maintaining a strict zero-preservatives policy.</p>
    </div>
  `
})
export class AboutPageComponent {}

@Component({
  selector: 'gv-policies-page',
  standalone: true,
  template: `
    <div class="gv-container" style="padding: 40px 20px 72px; max-width: 820px;">
      <span class="gv-eyebrow">CUSTOMER CARE</span>
      <h1 class="gv-serif" style="margin: 8px 0 18px;">Shipping, Freshness & Cancellation Policy</h1>
      <div class="gv-card" style="padding: 24px; line-height: 1.75;">
        <h3>Fresh Preparation & Perishable Care</h3>
        <p>All Gajendra Vilas sweets are prepared fresh in daily batches with zero preservatives. Perishable milk and ghee sweets are dispatched in food-grade sealed packaging with shelf-life and storage instructions printed on every box.</p>
        <h3>Delivery & Store Pickup</h3>
        <p>Same-day local delivery is available in serviceable Virudhunagar pincodes (626001, 626002) subject to slot cutoffs. Express pickup is available across all 4 Virudhunagar branches from 9:00 AM – 9:30 PM.</p>
        <h3>Cancellations & Refunds</h3>
        <p>Orders can be cancelled before preparation begins. Eligible online payment refunds are processed back to the original payment source via Razorpay within 5–7 business days.</p>
      </div>
    </div>
  `
})
export class PoliciesPageComponent {}
