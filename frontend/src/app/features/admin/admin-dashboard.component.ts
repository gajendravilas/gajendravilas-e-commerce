import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminService } from '../../core/admin.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { Category, Order, Product, StoreLocation } from '../../core/models';

type AdminTab = 'overview' | 'orders' | 'products' | 'inventory' | 'customers' | 'coupons' | 'stores' | 'cms' | 'reports';

@Component({
  selector: 'gv-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="gv-admin-shell">
      <!-- Branded Espresso Admin Sidebar -->
      <aside class="gv-admin-side">
        <div class="gv-admin-side__brand">
          <img src="https://www.gajendravilas.com/assets/logo.png" alt="Gajendra Vilas" />
          <div>
            <strong class="gv-serif">Gajendra Vilas</strong>
            <span>ADMINISTRATION</span>
          </div>
        </div>

        <nav class="gv-admin-nav">
          <button [class.active]="tab() === 'overview'" (click)="switchTab('overview')">Overview & KPIs</button>
          <button [class.active]="tab() === 'orders'" (click)="switchTab('orders')">Orders</button>
          <button [class.active]="tab() === 'products'" (click)="switchTab('products')">Products & Categories</button>
          <button [class.active]="tab() === 'inventory'" (click)="switchTab('inventory')">Inventory</button>
          <button [class.active]="tab() === 'customers'" (click)="switchTab('customers')">Customers</button>
          <button [class.active]="tab() === 'coupons'" (click)="switchTab('coupons')">Coupons & Promos</button>
          <button [class.active]="tab() === 'stores'" (click)="switchTab('stores')">Stores & Delivery</button>
          <button [class.active]="tab() === 'cms'" (click)="switchTab('cms')">Content & Settings</button>
          <button [class.active]="tab() === 'reports'" (click)="switchTab('reports')">Reports & Exports</button>
        </nav>

        <div class="gv-admin-side__foot">
          <a routerLink="/">← View Storefront</a>
          <button (click)="logout()">Sign Out</button>
        </div>
      </aside>

      <!-- Main Admin Content -->
      <main class="gv-admin-main">
        <header class="gv-admin-top">
          <div>
            <span class="gv-eyebrow">GAJENDRA VILAS MANAGEMENT</span>
            <h1 class="gv-serif">{{ tabTitle() }}</h1>
          </div>
          <div class="gv-admin-user">
            <span>{{ auth.user()?.fullName }}</span>
            <span class="gv-badge gv-badge--gold">{{ auth.user()?.roles?.[0] }}</span>
          </div>
        </header>

        <!-- 1. OVERVIEW (Real DB Metrics) -->
        @if (tab() === 'overview' && dashboard(); as d) {
          <div class="gv-kpi-grid">
            <div class="gv-card gv-kpi"><span>Today's Sales</span><strong>₹{{ d.todaySales | number:'1.2-2' }}</strong></div>
            <div class="gv-card gv-kpi"><span>Total Revenue</span><strong>₹{{ d.totalRevenue | number:'1.2-2' }}</strong></div>
            <div class="gv-card gv-kpi"><span>Total Orders</span><strong>{{ d.totalOrders }}</strong></div>
            <div class="gv-card gv-kpi"><span>Pending / Active</span><strong>{{ d.pendingOrders }}</strong></div>
            <div class="gv-card gv-kpi"><span>Completed</span><strong>{{ d.completedOrders }}</strong></div>
            <div class="gv-card gv-kpi"><span>Cancelled / Refunded</span><strong>{{ d.cancelledOrders }}</strong></div>
          </div>

          <div class="gv-admin-two">
            <!-- 7-Day Sales Bar Chart -->
            <div class="gv-card gv-box">
              <h3 class="gv-serif">7-Day Sales Trend (₹)</h3>
              <div class="gv-bar-chart">
                @for (pt of d.salesChart; track pt.date) {
                  <div class="gv-bar-col">
                    <div class="gv-bar" [style.height.%]="barHeight(pt.revenue, d.salesChart)"></div>
                    <small>{{ pt.date.slice(5) }}</small>
                  </div>
                }
              </div>
            </div>

            <!-- Low Stock Alerts -->
            <div class="gv-card gv-box">
              <h3 class="gv-serif">Low-Stock Alerts ({{ d.lowStockProducts?.length || 0 }})</h3>
              @for (ls of d.lowStockProducts; track ls.variantId) {
                <div class="gv-list-row">
                  <div><strong>{{ ls.productName }}</strong> ({{ ls.variantLabel }})</div>
                  <span class="gv-badge gv-badge--danger">{{ ls.stockQuantity }} left</span>
                </div>
              } @empty {
                <p class="gv-muted">All variants are above low-stock thresholds.</p>
              }
            </div>
          </div>

          <div class="gv-card gv-box" style="margin-top: 20px;">
            <h3 class="gv-serif">Recent Orders</h3>
            <div class="gv-table-wrap">
              <table class="gv-table">
                <thead><tr><th>Order #</th><th>Customer</th><th>Fulfillment</th><th>Payment</th><th>Status</th><th>Total</th></tr></thead>
                <tbody>
                  @for (o of d.recentOrders; track o.id) {
                    <tr>
                      <td><strong>{{ o.orderNumber }}</strong></td>
                      <td>{{ o.customerName }}<br/><small>{{ o.customerPhone }}</small></td>
                      <td>{{ o.fulfillmentType }}</td>
                      <td>{{ o.paymentMethod }} ({{ o.paymentStatus }})</td>
                      <td><span class="gv-badge gv-badge--gold">{{ o.status }}</span></td>
                      <td><strong>₹{{ o.totalAmount | number:'1.2-2' }}</strong></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6">No orders placed yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- 2. ORDERS MANAGEMENT -->
        @if (tab() === 'orders') {
          <div class="gv-card gv-box">
            <div class="gv-toolbar">
              <input type="search" [(ngModel)]="orderSearch" placeholder="Search order #, name, phone..." (keyup.enter)="loadOrders()" />
              <select [(ngModel)]="orderStatusFilter" (change)="loadOrders()">
                <option value="">All Statuses</option>
                @for (s of allStatuses; track s) { <option [value]="s">{{ s }}</option> }
              </select>
              <button class="gv-btn gv-btn--dark gv-btn--sm" (click)="loadOrders()">Filter</button>
            </div>
            <div class="gv-table-wrap">
              <table class="gv-table">
                <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  @for (o of orders(); track o.id) {
                    <tr>
                      <td><strong>{{ o.orderNumber }}</strong><br/><small>{{ o.createdAt | date:'short' }}</small></td>
                      <td>{{ o.customerName }}<br/><small>{{ o.customerPhone }}</small></td>
                      <td>{{ o.items.length }} item(s)</td>
                      <td><strong>₹{{ o.totalAmount | number:'1.2-2' }}</strong><br/><small>{{ o.paymentMethod }} / {{ o.paymentStatus }}</small></td>
                      <td>
                        <select [ngModel]="o.status" (ngModelChange)="changeOrderStatus(o.id, $event)">
                          @for (s of allStatuses; track s) { <option [value]="s">{{ s }}</option> }
                        </select>
                      </td>
                      <td class="gv-acts">
                        @if (o.paymentStatus === 'PAID' && o.status !== 'REFUNDED') {
                          <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="refundOrder(o.id)">Refund</button>
                        }
                        @if (o.status !== 'CANCELLED' && o.status !== 'DELIVERED' && o.status !== 'REFUNDED') {
                          <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="cancelOrder(o.id)">Cancel</button>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- 3. PRODUCTS & CATEGORIES -->
        @if (tab() === 'products') {
          <div class="gv-admin-two">
            <div class="gv-card gv-box">
              <h3 class="gv-serif">Create New Product</h3>
              <form (ngSubmit)="createProduct()">
                <div class="gv-field"><label>Category</label>
                  <select [(ngModel)]="newProd.categoryId" name="pCat" required>
                    @for (c of categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
                  </select>
                </div>
                <div class="gv-field"><label>Product Name</label><input [(ngModel)]="newProd.name" name="pName" required /></div>
                <div class="gv-field"><label>Short Description</label><input [(ngModel)]="newProd.shortDescription" name="pDesc" /></div>
                <div class="gv-field"><label>Image URL</label><input [(ngModel)]="newProd.imageUrl" name="pImg" placeholder="https://www.gajendravilas.com/assets/catalogue/halwa.png" /></div>
                <div class="gv-three">
                  <div class="gv-field"><label>SKU</label><input [(ngModel)]="newProd.sku" name="pSku" required placeholder="GV-NEW-250" /></div>
                  <div class="gv-field"><label>Weight</label><input [(ngModel)]="newProd.label" name="pLbl" required placeholder="250g" /></div>
                  <div class="gv-field"><label>Price (₹)</label><input type="number" [(ngModel)]="newProd.price" name="pPrice" required /></div>
                </div>
                <button type="submit" class="gv-btn gv-btn--primary gv-btn--sm">Create Product</button>
              </form>
            </div>

            <div class="gv-card gv-box">
              <h3 class="gv-serif">Categories ({{ categories().length }})</h3>
              @for (c of categories(); track c.id) {
                <div class="gv-list-row">
                  <span><strong>{{ c.name }}</strong> <small>({{ c.slug }})</small></span>
                  <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="toggleCategory(c)">
                    {{ c.active ? 'Active' : 'Inactive' }}
                  </button>
                </div>
              }
            </div>
          </div>

          <div class="gv-card gv-box" style="margin-top: 20px;">
            <h3 class="gv-serif">Products Catalog ({{ products().length }})</h3>
            <div class="gv-table-wrap">
              <table class="gv-table">
                <thead><tr><th>Product</th><th>Category</th><th>Variants</th><th>Starting Price</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  @for (p of products(); track p.id) {
                    <tr>
                      <td><strong>{{ p.name }}</strong></td>
                      <td>{{ p.categoryName }}</td>
                      <td>{{ p.variants.length }} weight(s)</td>
                      <td>₹{{ p.startingPrice | number:'1.0-0' }}</td>
                      <td><span class="gv-badge" [class]="p.published ? 'gv-badge gv-badge--success' : 'gv-badge gv-badge--neutral'">{{ p.published ? 'Published' : 'Draft' }}</span></td>
                      <td><button class="gv-btn gv-btn--outline gv-btn--sm" (click)="archiveProduct(p.id)">Archive</button></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- 4. INVENTORY -->
        @if (tab() === 'inventory') {
          <div class="gv-card gv-box">
            <h3 class="gv-serif">Variant Inventory Management</h3>
            <div class="gv-table-wrap">
              <table class="gv-table">
                <thead><tr><th>SKU</th><th>Product</th><th>Variant</th><th>Stock</th><th>Threshold</th><th>Quick Adjust</th></tr></thead>
                <tbody>
                  @for (inv of inventory(); track inv.variantId) {
                    <tr>
                      <td><code>{{ inv.sku }}</code></td>
                      <td>{{ inv.productName }}</td>
                      <td>{{ inv.variantLabel }}</td>
                      <td>
                        <span class="gv-badge" [class]="inv.lowStock ? 'gv-badge gv-badge--danger' : 'gv-badge gv-badge--success'">
                          {{ inv.stockQuantity }}
                        </span>
                      </td>
                      <td>{{ inv.lowStockThreshold }}</td>
                      <td class="gv-acts">
                        <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="adjustStock(inv.variantId, 10)">+10</button>
                        <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="adjustStock(inv.variantId, -5)">−5</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- 5. CUSTOMERS -->
        @if (tab() === 'customers') {
          <div class="gv-card gv-box">
            <h3 class="gv-serif">Registered Customers</h3>
            <div class="gv-table-wrap">
              <table class="gv-table">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  @for (c of customers(); track c.id) {
                    <tr>
                      <td><strong>{{ c.fullName }}</strong></td>
                      <td>{{ c.email }}</td>
                      <td>{{ c.phone || '—' }}</td>
                      <td>{{ c.orderCount }}</td>
                      <td><span class="gv-badge" [class]="c.active ? 'gv-badge gv-badge--success' : 'gv-badge gv-badge--danger'">{{ c.active ? 'Active' : 'Suspended' }}</span></td>
                      <td><button class="gv-btn gv-btn--outline gv-btn--sm" (click)="toggleCustomer(c)">{{ c.active ? 'Suspend' : 'Activate' }}</button></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="6">No registered customers yet.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- 6. COUPONS -->
        @if (tab() === 'coupons') {
          <div class="gv-admin-two">
            <form (ngSubmit)="createCoupon()" class="gv-card gv-box">
              <h3 class="gv-serif">Create Coupon</h3>
              <div class="gv-field"><label>Code</label><input [(ngModel)]="newCoupon.code" name="cCode" required placeholder="DIWALI15" /></div>
              <div class="gv-field"><label>Description</label><input [(ngModel)]="newCoupon.description" name="cDesc" /></div>
              <div class="gv-three">
                <div class="gv-field"><label>Type</label>
                  <select [(ngModel)]="newCoupon.discountType" name="cType"><option value="PERCENTAGE">PERCENTAGE</option><option value="FIXED">FIXED</option></select>
                </div>
                <div class="gv-field"><label>Value</label><input type="number" [(ngModel)]="newCoupon.discountValue" name="cVal" required /></div>
                <div class="gv-field"><label>Min Order ₹</label><input type="number" [(ngModel)]="newCoupon.minOrderValue" name="cMin" /></div>
              </div>
              <button type="submit" class="gv-btn gv-btn--primary gv-btn--sm">Create Coupon</button>
            </form>

            <div class="gv-card gv-box">
              <h3 class="gv-serif">Active Coupons</h3>
              @for (cp of coupons(); track cp.id) {
                <div class="gv-list-row">
                  <div><strong>{{ cp.code }}</strong> — {{ cp.discountType === 'PERCENTAGE' ? cp.discountValue + '%' : '₹' + cp.discountValue }} (Used: {{ cp.timesUsed }})</div>
                  <button class="gv-btn gv-btn--outline gv-btn--sm" (click)="deleteCoupon(cp.id)">Delete</button>
                </div>
              }
            </div>
          </div>
        }

        <!-- 7. STORES & DELIVERY ZONES -->
        @if (tab() === 'stores') {
          <div class="gv-admin-two">
            <div class="gv-card gv-box">
              <h3 class="gv-serif">Store Locations ({{ stores().length }})</h3>
              @for (s of stores(); track s.id) {
                <div class="gv-list-row">
                  <div><strong>{{ s.name }}</strong><br/><small>{{ s.addressLine1 }} • {{ s.phone }}</small></div>
                  <span class="gv-badge gv-badge--success">{{ s.active ? 'Open' : 'Closed' }}</span>
                </div>
              }
            </div>

            <div class="gv-card gv-box">
              <h3 class="gv-serif">Delivery Pincode Zones ({{ zones().length }})</h3>
              @for (z of zones(); track z.id) {
                <div class="gv-list-row">
                  <div><strong>{{ z.pincode }} — {{ z.areaName }}</strong><br/><small>Fee: ₹{{ z.deliveryFee }} • Free ≥ ₹{{ z.freeDeliveryThreshold }}</small></div>
                  <span class="gv-badge gv-badge--gold">{{ z.sameDayAvailable ? 'Same Day' : z.estimatedDays + 'd' }}</span>
                </div>
              }
            </div>
          </div>
        }

        <!-- 8. CMS & SETTINGS -->
        @if (tab() === 'cms') {
          <div class="gv-card gv-box">
            <h3 class="gv-serif">Storefront & Business Settings</h3>
            @for (st of settings(); track st.settingKey) {
              <div class="gv-field">
                <label>{{ st.settingKey }} <small style="color: var(--gv-text-muted); font-weight: 400;">— {{ st.description }}</small></label>
                <input [(ngModel)]="st.settingValue" [name]="st.settingKey" />
              </div>
            }
            <button class="gv-btn gv-btn--dark gv-btn--sm" (click)="saveSettings()">Save All Settings</button>
          </div>
        }

        <!-- 9. REPORTS -->
        @if (tab() === 'reports') {
          <div class="gv-card gv-box">
            <h3 class="gv-serif">Download Business Reports</h3>
            <p>Export real-time PostgreSQL order, tax, discount, and payment records.</p>
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
              <button class="gv-btn gv-btn--dark" (click)="exportCsv()">Download Orders CSV</button>
              <button class="gv-btn gv-btn--primary" (click)="exportXlsx()">Download Orders Excel (.xlsx)</button>
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .gv-admin-shell {
      display: grid;
      grid-template-columns: 1fr;
      min-height: 100vh;
      @media (min-width: 960px) { grid-template-columns: 250px 1fr; }
    }
    .gv-admin-side {
      background: var(--gv-surface-dark);
      color: var(--gv-text-on-dark-muted);
      padding: 22px 16px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      &__brand {
        display: flex; align-items: center; gap: 10px; padding-bottom: 16px;
        border-bottom: 1px solid rgba(255,255,255,0.12);
        img { width: 38px; height: 38px; border-radius: 50%; background: var(--gv-bg-cream); padding: 2px; }
        strong { display: block; color: #fff; font-size: 1.1rem; }
        span { font-size: 9px; letter-spacing: 0.16em; color: var(--gv-accent-gold); }
      }
      &__foot {
        margin-top: auto; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.12);
        display: flex; justify-content: space-between; font-size: 0.82rem;
        button { border: none; background: transparent; color: var(--gv-accent-amber); cursor: pointer; font-weight: 600; }
      }
    }
    .gv-admin-nav {
      display: flex; flex-direction: column; gap: 4px;
      button {
        text-align: left; border: none; background: transparent; color: var(--gv-text-on-dark-muted);
        padding: 10px 12px; border-radius: var(--gv-radius-sm); font-size: 0.86rem; font-weight: 500; cursor: pointer;
        &:hover, &.active { background: var(--gv-surface-dark-elevated); color: #fff; }
        &.active { border-left: 3px solid var(--gv-accent-gold); }
      }
    }
    .gv-admin-main { padding: 24px; background: var(--gv-bg-canvas); overflow-x: hidden; }
    .gv-admin-top { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; h1 { margin: 4px 0 0; font-size: 1.9rem; } }
    .gv-admin-user { display: flex; align-items: center; gap: 10px; font-size: 0.86rem; font-weight: 600; }
    .gv-kpi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .gv-kpi { padding: 18px; span { display: block; font-size: 0.78rem; color: var(--gv-text-muted); margin-bottom: 6px; } strong { font-size: 1.45rem; color: var(--gv-text-primary); } }
    .gv-admin-two { display: grid; grid-template-columns: 1fr; gap: 18px; @media (min-width: 900px) { grid-template-columns: 1fr 1fr; } }
    .gv-box { padding: 20px; h3 { margin: 0 0 14px; font-size: 1.15rem; } }
    .gv-bar-chart { display: flex; align-items: flex-end; gap: 10px; height: 150px; padding-top: 12px; }
    .gv-bar-col { flex: 1; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 6px; }
    .gv-bar { width: 100%; min-height: 6px; background: var(--gv-accent-primary); border-radius: 6px 6px 0 0; }
    .gv-list-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--gv-border-hairline); font-size: 0.86rem; }
    .gv-toolbar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; input, select { padding: 8px 12px; border: 1px solid var(--gv-border-strong); border-radius: var(--gv-radius-sm); } }
    .gv-table-wrap { overflow-x: auto; }
    .gv-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--gv-border-hairline); } th { font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--gv-text-muted); } }
    .gv-acts { display: flex; gap: 6px; }
    .gv-three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private readonly admin = inject(AdminService);
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly tab = signal<AdminTab>('overview');
  readonly dashboard = signal<any>(null);
  readonly orders = signal<Order[]>([]);
  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly inventory = signal<any[]>([]);
  readonly customers = signal<any[]>([]);
  readonly coupons = signal<any[]>([]);
  readonly stores = signal<StoreLocation[]>([]);
  readonly zones = signal<any[]>([]);
  readonly settings = signal<any[]>([]);

  readonly allStatuses = [
    'PENDING', 'PAYMENT_PENDING', 'CONFIRMED', 'ACCEPTED', 'PREPARING',
    'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'REFUND_INITIATED', 'REFUNDED'
  ];

  orderSearch = '';
  orderStatusFilter = '';

  newProd = { categoryId: '', name: '', shortDescription: '', imageUrl: 'https://www.gajendravilas.com/assets/catalogue/halwa.png', sku: '', label: '250g', price: 200 };
  newCoupon = { code: '', description: '', discountType: 'PERCENTAGE', discountValue: 10, minOrderValue: 500 };

  ngOnInit(): void {
    this.loadOverview();
  }

  tabTitle(): string {
    const map: Record<AdminTab, string> = {
      overview: 'Dashboard Overview',
      orders: 'Order Management',
      products: 'Products & Categories',
      inventory: 'Inventory Control',
      customers: 'Customer Directory',
      coupons: 'Coupons & Promotions',
      stores: 'Stores & Delivery Rules',
      cms: 'Content & Settings',
      reports: 'Sales & Order Reports'
    };
    return map[this.tab()];
  }

  switchTab(t: AdminTab): void {
    this.tab.set(t);
    if (t === 'overview') this.loadOverview();
    if (t === 'orders') this.loadOrders();
    if (t === 'products') this.loadProductsAndCategories();
    if (t === 'inventory') this.admin.getInventory().subscribe((r) => this.inventory.set(r.data || []));
    if (t === 'customers') this.admin.getCustomers().subscribe((r) => this.customers.set(r.data?.content || []));
    if (t === 'coupons') this.admin.getCoupons().subscribe((r) => this.coupons.set(r.data || []));
    if (t === 'stores') {
      this.admin.getStores().subscribe((r) => this.stores.set(r.data || []));
      this.admin.getDeliveryZones().subscribe((r) => this.zones.set(r.data || []));
    }
    if (t === 'cms') this.admin.getSettings().subscribe((r) => this.settings.set(r.data || []));
  }

  loadOverview(): void {
    this.admin.getDashboard().subscribe((r) => this.dashboard.set(r.data));
  }

  loadOrders(): void {
    this.admin.getOrders(this.orderStatusFilter || undefined, this.orderSearch || undefined).subscribe((r) => this.orders.set(r.data?.content || []));
  }

  loadProductsAndCategories(): void {
    this.admin.getCategories().subscribe((r) => {
      const list = r.data || [];
      this.categories.set(list);
      if (!this.newProd.categoryId && list.length) this.newProd.categoryId = list[0].id;
    });
    this.admin.getProducts(0, 50).subscribe((r) => this.products.set(r.data?.content || []));
  }

  barHeight(rev: number, chart: any[]): number {
    const max = Math.max(1, ...chart.map((c) => Number(c.revenue || 0)));
    return Math.max(6, Math.round((Number(rev || 0) / max) * 100));
  }

  changeOrderStatus(orderId: string, status: string): void {
    this.admin.updateOrderStatus(orderId, status, `Status updated to ${status}`).subscribe({
      next: () => { this.toast.success(`Order updated to ${status}`); this.loadOrders(); },
      error: (e) => this.toast.error(e?.error?.message || 'Status update failed')
    });
  }

  cancelOrder(orderId: string): void {
    this.admin.cancelOrder(orderId, 'Cancelled by administrator').subscribe({
      next: () => { this.toast.success('Order cancelled & stock restored'); this.loadOrders(); },
      error: (e) => this.toast.error(e?.error?.message || 'Cancel failed')
    });
  }

  refundOrder(orderId: string): void {
    this.admin.refundOrder(orderId, 'Admin initiated refund').subscribe({
      next: () => { this.toast.success('Refund processed'); this.loadOrders(); },
      error: (e) => this.toast.error(e?.error?.message || 'Refund failed')
    });
  }

  createProduct(): void {
    this.admin.createProduct({
      categoryId: this.newProd.categoryId,
      name: this.newProd.name,
      shortDescription: this.newProd.shortDescription,
      imageUrls: [this.newProd.imageUrl],
      active: true,
      published: true,
      variants: [{
        sku: this.newProd.sku,
        label: this.newProd.label,
        weightGrams: 250,
        mrp: this.newProd.price + 20,
        sellingPrice: this.newProd.price,
        defaultVariant: true,
        initialStock: 30
      }]
    }).subscribe({
      next: () => {
        this.toast.success('Product created');
        this.newProd.name = '';
        this.newProd.sku = '';
        this.loadProductsAndCategories();
      },
      error: (e) => this.toast.error(e?.error?.message || 'Product creation failed')
    });
  }

  toggleCategory(c: Category): void {
    this.admin.updateCategory(c.id, { ...c, active: !c.active }).subscribe(() => {
      this.toast.success(`Category ${c.active ? 'deactivated' : 'activated'}`);
      this.loadProductsAndCategories();
    });
  }

  archiveProduct(id: string): void {
    this.admin.archiveProduct(id).subscribe(() => {
      this.toast.show('Product archived', 'info');
      this.loadProductsAndCategories();
    });
  }

  adjustStock(variantId: string, delta: number): void {
    this.admin.adjustInventory(variantId, { delta, reason: 'Admin quick adjustment' }).subscribe({
      next: () => {
        this.toast.success('Inventory updated');
        this.admin.getInventory().subscribe((r) => this.inventory.set(r.data || []));
      },
      error: (e) => this.toast.error(e?.error?.message || 'Adjustment failed')
    });
  }

  toggleCustomer(c: any): void {
    this.admin.toggleCustomerStatus(c.id, !c.active).subscribe(() => {
      this.toast.success('Customer status updated');
      this.admin.getCustomers().subscribe((r) => this.customers.set(r.data?.content || []));
    });
  }

  createCoupon(): void {
    const now = new Date();
    const exp = new Date(now.getTime() + 90 * 86400000);
    this.admin.createCoupon({
      ...this.newCoupon,
      startsAt: now.toISOString(),
      expiresAt: exp.toISOString(),
      perCustomerLimit: 2,
      active: true
    }).subscribe({
      next: () => {
        this.toast.success('Coupon created');
        this.newCoupon.code = '';
        this.admin.getCoupons().subscribe((r) => this.coupons.set(r.data || []));
      },
      error: (e) => this.toast.error(e?.error?.message || 'Failed to create coupon')
    });
  }

  deleteCoupon(id: string): void {
    this.admin.deleteCoupon(id).subscribe(() => {
      this.toast.show('Coupon removed', 'info');
      this.admin.getCoupons().subscribe((r) => this.coupons.set(r.data || []));
    });
  }

  saveSettings(): void {
    const map: Record<string, string> = {};
    for (const s of this.settings()) map[s.settingKey] = s.settingValue;
    this.admin.updateSettings(map).subscribe(() => this.toast.success('Settings saved'));
  }

  exportCsv(): void {
    this.admin.downloadOrdersCsv().subscribe((blob) => this.downloadBlob(blob, 'gajendravilas-orders.csv'));
  }

  exportXlsx(): void {
    this.admin.downloadOrdersXlsx().subscribe((blob) => this.downloadBlob(blob, 'gajendravilas-orders.xlsx'));
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
