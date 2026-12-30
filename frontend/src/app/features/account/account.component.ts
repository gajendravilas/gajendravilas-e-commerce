import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { StorefrontService } from '../../core/storefront.service';
import { ToastService } from '../../core/toast.service';
import { CustomerAddress, Order, Product } from '../../core/models';
import { ProductCardComponent } from '../../shared/product-card.component';

@Component({
  selector: 'gv-account',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent],
  template: `
    <div class="gv-container gv-acc-wrap">
      <div class="gv-acc-head">
        <div>
          <span class="gv-eyebrow">MY ACCOUNT</span>
          <h1 class="gv-serif">Namaskaram, {{ auth.user()?.fullName }}</h1>
        </div>
        <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="logout()">Sign Out</button>
      </div>

      <div class="gv-acc-tabs">
        <button [class.active]="tab() === 'orders'" (click)="tab.set('orders')">Orders</button>
        <button [class.active]="tab() === 'wishlist'" (click)="tab.set('wishlist')">Wishlist ({{ wishlist().length }})</button>
        <button [class.active]="tab() === 'addresses'" (click)="tab.set('addresses')">Address Book</button>
        <button [class.active]="tab() === 'profile'" (click)="tab.set('profile')">Profile & Notifications</button>
      </div>

      @if (tab() === 'orders') {
        <div class="gv-card gv-panel">
          <h3 class="gv-serif">Order History</h3>
          @for (o of orders(); track o.id) {
            <div class="gv-ord-row">
              <div>
                <strong>{{ o.orderNumber }}</strong>
                <span class="gv-badge gv-badge--gold" style="margin-left: 8px;">{{ o.status }}</span>
                <p>{{ o.items.length }} item(s) • {{ o.fulfillmentType }} • {{ o.paymentMethod }} ({{ o.paymentStatus }})</p>
              </div>
              <div class="gv-ord-row__right">
                <strong>₹{{ o.totalAmount | number:'1.2-2' }}</strong>
                <a [routerLink]="['/track-order']" [queryParams]="{ order: o.orderNumber }" class="gv-view-all">Track →</a>
              </div>
            </div>
          } @empty {
            <p class="gv-muted">You haven't placed any orders yet. <a routerLink="/products" class="gv-view-all">Start shopping →</a></p>
          }
        </div>
      }

      @if (tab() === 'wishlist') {
        <div class="gv-wish-grid">
          @for (p of wishlist(); track p.id) {
            <gv-product-card [product]="p" />
          } @empty {
            <div class="gv-card gv-panel"><p>No favourites saved yet.</p></div>
          }
        </div>
      }

      @if (tab() === 'addresses') {
        <div class="gv-addr-grid">
          <div class="gv-card gv-panel">
            <h3 class="gv-serif">Saved Addresses</h3>
            @for (a of addresses(); track a.id) {
              <div class="gv-addr-item">
                <div>
                  <strong>{{ a.label }} — {{ a.recipientName }}</strong>
                  <p>{{ a.line1 }} {{ a.line2 }}, {{ a.city }}, {{ a.state }} – {{ a.pincode }}</p>
                  <small>{{ a.phone }}</small>
                </div>
                <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="deleteAddress(a.id)">Delete</button>
              </div>
            } @empty {
              <p>No addresses saved yet.</p>
            }
          </div>

          <form (ngSubmit)="saveAddress()" class="gv-card gv-panel">
            <h3 class="gv-serif">Add New Address</h3>
            <div class="gv-field"><label>Label</label><input [(ngModel)]="addrForm.label" name="label" /></div>
            <div class="gv-field"><label>Recipient Name</label><input [(ngModel)]="addrForm.recipientName" name="rn" required /></div>
            <div class="gv-field"><label>Phone</label><input [(ngModel)]="addrForm.phone" name="ph" required /></div>
            <div class="gv-field"><label>Address Line 1</label><input [(ngModel)]="addrForm.line1" name="l1" required /></div>
            <div class="gv-field"><label>City</label><input [(ngModel)]="addrForm.city" name="city" required /></div>
            <div class="gv-field"><label>Pincode</label><input [(ngModel)]="addrForm.pincode" name="pin" required /></div>
            <button type="submit" class="gv-btn gv-btn--dark gv-btn--sm">Save Address</button>
          </form>
        </div>
      }

      @if (tab() === 'profile') {
        <form (ngSubmit)="saveProfile()" class="gv-card gv-panel" style="max-width: 540px;">
          <h3 class="gv-serif">Profile & Notification Preferences</h3>
          <div class="gv-field"><label>Full Name</label><input [(ngModel)]="profile.fullName" name="pName" required /></div>
          <div class="gv-field"><label>Phone</label><input [(ngModel)]="profile.phone" name="pPhone" /></div>
          <label class="gv-chk"><input type="checkbox" [(ngModel)]="profile.emailNotifications" name="en" /> Email Order Updates</label>
          <label class="gv-chk"><input type="checkbox" [(ngModel)]="profile.whatsappNotifications" name="wn" /> WhatsApp Delivery Alerts</label>
          <button type="submit" class="gv-btn gv-btn--dark gv-btn--sm" style="margin-top: 12px;">Update Profile</button>
        </form>
      }
    </div>
  `,
  styles: [`
    .gv-acc-wrap { padding-top: 32px; padding-bottom: 64px; }
    .gv-acc-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 22px; h1 { margin: 4px 0 0; } }
    .gv-acc-tabs {
      display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px;
      button {
        padding: 9px 16px; border-radius: var(--gv-radius-pill); border: 1px solid var(--gv-border-strong);
        background: #fff; font-weight: 600; font-size: 0.84rem; cursor: pointer;
        &.active { background: var(--gv-surface-dark); color: #fff; border-color: var(--gv-surface-dark); }
      }
    }
    .gv-panel { padding: 22px; h3 { margin-bottom: 16px; } }
    .gv-ord-row {
      display: flex; justify-content: space-between; align-items: center; gap: 16px;
      padding: 14px 0; border-bottom: 1px solid var(--gv-border-hairline);
      p { margin: 4px 0 0; font-size: 0.82rem; color: var(--gv-text-muted); }
      &__right { text-align: right; display: flex; flex-direction: column; gap: 4px; }
    }
    .gv-wish-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
    .gv-addr-grid { display: grid; grid-template-columns: 1fr; gap: 20px; @media (min-width: 820px) { grid-template-columns: 1.1fr 0.9fr; } }
    .gv-addr-item { display: flex; justify-content: space-between; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid var(--gv-border-hairline); p { margin: 4px 0; font-size: 0.84rem; } }
    .gv-chk { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-size: 0.88rem; }
  `]
})
export class AccountComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly storefront = inject(StorefrontService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly tab = signal<'orders' | 'wishlist' | 'addresses' | 'profile'>('orders');
  readonly orders = signal<Order[]>([]);
  readonly wishlist = signal<Product[]>([]);
  readonly addresses = signal<CustomerAddress[]>([]);

  profile = { fullName: '', phone: '', emailNotifications: true, smsNotifications: true, whatsappNotifications: true };
  addrForm = { label: 'Home', recipientName: '', phone: '', line1: '', city: 'Virudhunagar', state: 'Tamil Nadu', pincode: '626001', defaultAddress: true };

  ngOnInit(): void {
    if (this.route.snapshot.data['defaultTab']) {
      this.tab.set(this.route.snapshot.data['defaultTab']);
    }
    this.storefront.getMyOrders().subscribe((r) => this.orders.set(r.data?.content || []));
    this.storefront.getWishlist().subscribe((r) => this.wishlist.set(r.data || []));
    this.storefront.getAddresses().subscribe((r) => this.addresses.set(r.data || []));
    this.storefront.getProfile().subscribe((r) => {
      if (r.data) this.profile = { ...this.profile, ...r.data };
    });
  }

  saveAddress(): void {
    this.storefront.addAddress(this.addrForm).subscribe({
      next: (r) => {
        this.addresses.update((list) => [r.data, ...list]);
        this.toast.success('Address saved');
      },
      error: () => this.toast.error('Unable to save address')
    });
  }

  deleteAddress(id: string): void {
    this.storefront.deleteAddress(id).subscribe(() => {
      this.addresses.update((list) => list.filter((a) => a.id !== id));
      this.toast.show('Address deleted', 'info');
    });
  }

  saveProfile(): void {
    this.storefront.updateProfile(this.profile).subscribe({
      next: () => this.toast.success('Profile updated'),
      error: () => this.toast.error('Unable to update profile')
    });
  }

  logout(): void {
    this.auth.logout();
    this.toast.show('Signed out successfully', 'info');
    this.router.navigate(['/']);
  }
}
