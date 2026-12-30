import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../core/storefront.service';
import { CartService } from '../../core/cart.service';
import { Category, Product } from '../../core/models';
import { ProductCardComponent } from '../../shared/product-card.component';

@Component({
  selector: 'gv-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent],
  template: `
    <div class="gv-plp-banner">
      <div class="gv-container">
        <span class="gv-eyebrow">GAJENDRA VILAS CATALOGUE</span>
        <h1 class="gv-serif">{{ activeCategoryName() }}</h1>
        <p>Freshly prepared sweets, pure cow ghee delicacies, and Virudhunagar savouries.</p>
      </div>
    </div>

    <div class="gv-container gv-plp-layout">
      <!-- Filters Sidebar -->
      <aside class="gv-filters gv-card">
        <div class="gv-filters__head">
          <strong>Filters</strong>
          <button type="button" (click)="resetFilters()">Reset</button>
        </div>

        <div class="gv-field">
          <label>Search</label>
          <input type="search" [(ngModel)]="search" (keyup.enter)="applyFilters()" placeholder="Search sweets & snacks..." />
        </div>

        <div class="gv-field">
          <label>Category</label>
          <select [(ngModel)]="selectedCategory" (change)="applyFilters()">
            <option value="">All Categories</option>
            @for (c of categories(); track c.id) {
              <option [value]="c.slug">{{ c.name }}</option>
            }
          </select>
        </div>

        <div class="gv-field">
          <label>Sort By</label>
          <select [(ngModel)]="sortBy" (change)="applyFilters()">
            <option value="featured">Featured & Best Sellers</option>
            <option value="newest">New Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>

        <div class="gv-price-row">
          <div class="gv-field">
            <label>Min ₹</label>
            <input type="number" [(ngModel)]="minPrice" min="0" placeholder="0" />
          </div>
          <div class="gv-field">
            <label>Max ₹</label>
            <input type="number" [(ngModel)]="maxPrice" min="0" placeholder="2000" />
          </div>
        </div>

        <label class="gv-check">
          <input type="checkbox" [(ngModel)]="bestSellerOnly" (change)="applyFilters()" />
          <span>Best Sellers Only</span>
        </label>
        <label class="gv-check">
          <input type="checkbox" [(ngModel)]="festivalOnly" (change)="applyFilters()" />
          <span>Festival Specials</span>
        </label>
        <label class="gv-check">
          <input type="checkbox" [(ngModel)]="inStockOnly" />
          <span>In Stock Only</span>
        </label>

        <button class="gv-btn gv-btn--dark gv-btn--block gv-btn--sm" (click)="applyFilters()" style="margin-top: 12px;">
          Apply Filters
        </button>
      </aside>

      <!-- Product Grid -->
      <main>
        <div class="gv-plp-meta">
          <span>Showing {{ visibleProducts().length }} of {{ totalElements() }} delicacies</span>
        </div>

        @if (loading()) {
          <div class="gv-plp-grid">
            @for (n of [1,2,3,4,5,6]; track n) {
              <div class="gv-skeleton" style="height: 320px;"></div>
            }
          </div>
        } @else if (visibleProducts().length === 0) {
          <div class="gv-empty gv-card">
            <h3 class="gv-serif">No matching sweets or snacks found</h3>
            <p>Try clearing your search or selecting another category.</p>
            <button class="gv-btn gv-btn--dark gv-btn--pill" (click)="resetFilters()">View All Products</button>
          </div>
        } @else {
          <div class="gv-plp-grid">
            @for (p of visibleProducts(); track p.id) {
              <gv-product-card [product]="p" [showQuickView]="true" (quickView)="quickViewProduct.set($event)" />
            }
          </div>

          @if (totalPages() > 1) {
            <div class="gv-pagination">
              <button class="gv-btn gv-btn--outline gv-btn--sm" [disabled]="page() === 0" (click)="goPage(page() - 1)">← Previous</button>
              <span>Page {{ page() + 1 }} of {{ totalPages() }}</span>
              <button class="gv-btn gv-btn--outline gv-btn--sm" [disabled]="page() + 1 >= totalPages()" (click)="goPage(page() + 1)">Next →</button>
            </div>
          }
        }
      </main>
    </div>

    <!-- Quick View Modal -->
    @if (quickViewProduct(); as qp) {
      <div class="gv-modal-backdrop" (click)="quickViewProduct.set(null)">
        <div class="gv-modal gv-card" (click)="$event.stopPropagation()">
          <button class="gv-modal__close" (click)="quickViewProduct.set(null)">✕</button>
          <div class="gv-modal__grid">
            <img [src]="qp.images[0]?.imageUrl || 'https://www.gajendravilas.com/assets/catalogue/halwa.png'" [alt]="qp.name" />
            <div>
              <span class="gv-eyebrow">{{ qp.categoryName }}</span>
              <h2 class="gv-serif">{{ qp.name }}</h2>
              <p>{{ qp.shortDescription || qp.description }}</p>
              <p class="gv-modal__meta"><strong>Shelf Life:</strong> {{ qp.shelfLifeNote || 'Prepared fresh daily' }}</p>
              <div class="gv-modal__actions">
                <a [routerLink]="['/product', qp.slug]" (click)="quickViewProduct.set(null)" class="gv-btn gv-btn--outline gv-btn--sm">Full Details</a>
                @if (qp.variants[0]) {
                  <button class="gv-btn gv-btn--dark gv-btn--sm" (click)="quickAdd(qp.variants[0].id)">
                    Add {{ qp.variants[0].label }} — ₹{{ qp.variants[0].sellingPrice }}
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .gv-plp-banner {
      background: var(--gv-bg-cream);
      border-bottom: 1px solid var(--gv-border-hairline);
      padding: 36px 0;
      h1 { font-size: clamp(1.8rem, 3.5vw, 2.5rem); margin: 6px 0 6px; }
      p { margin: 0; color: var(--gv-text-muted); }
    }
    .gv-plp-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      padding-top: 28px;
      padding-bottom: 56px;
      @media (min-width: 960px) { grid-template-columns: 270px 1fr; align-items: start; }
    }
    .gv-filters {
      padding: 20px;
      &__head {
        display: flex;
        justify-content: space-between;
        margin-bottom: 14px;
        button { border: none; background: transparent; color: var(--gv-accent-primary); font-weight: 600; cursor: pointer; }
      }
    }
    .gv-price-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .gv-check {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      margin-bottom: 8px;
      cursor: pointer;
    }
    .gv-plp-meta { font-size: 0.85rem; color: var(--gv-text-muted); margin-bottom: 16px; }
    .gv-plp-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
      @media (min-width: 768px) { grid-template-columns: repeat(3, 1fr); gap: 18px; }
    }
    .gv-empty { text-align: center; padding: 48px 24px; }
    .gv-pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      margin-top: 28px;
      font-size: 0.86rem;
    }
    .gv-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(29,18,13,0.55);
      z-index: 100;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .gv-modal {
      position: relative;
      max-width: 680px;
      width: 100%;
      padding: 24px;
      &__close {
        position: absolute;
        top: 14px;
        right: 14px;
        border: none;
        background: var(--gv-surface-tint);
        width: 32px;
        height: 32px;
        border-radius: 50%;
        cursor: pointer;
      }
      &__grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 20px;
        @media (min-width: 640px) { grid-template-columns: 240px 1fr; }
        img { width: 100%; border-radius: var(--gv-radius-md); object-fit: cover; }
      }
      &__meta { font-size: 0.84rem; color: var(--gv-text-muted); }
      &__actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
    }
  `]
})
export class ProductListComponent implements OnInit {
  private readonly storefront = inject(StorefrontService);
  private readonly cart = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly page = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly quickViewProduct = signal<Product | null>(null);

  search = '';
  selectedCategory = '';
  sortBy = 'featured';
  minPrice?: number;
  maxPrice?: number;
  bestSellerOnly = false;
  festivalOnly = false;
  inStockOnly = false;

  ngOnInit(): void {
    this.storefront.getCategories().subscribe((r) => this.categories.set(r.data || []));
    this.route.queryParams.subscribe((params) => {
      this.selectedCategory = params['category'] || '';
      this.search = params['search'] || '';
      this.bestSellerOnly = params['bestSeller'] === 'true';
      this.festivalOnly = params['festivalSpecial'] === 'true';
      this.page.set(0);
      this.loadProducts();
    });
  }

  activeCategoryName(): string {
    if (!this.selectedCategory) return 'All Sweets & Savouries';
    return this.categories().find((c) => c.slug === this.selectedCategory)?.name || this.selectedCategory;
  }

  visibleProducts(): Product[] {
    const list = this.products();
    return this.inStockOnly ? list.filter((p) => p.inStock) : list;
  }

  loadProducts(): void {
    this.loading.set(true);
    this.storefront.getProducts({
      category: this.selectedCategory || undefined,
      search: this.search.trim() || undefined,
      bestSeller: this.bestSellerOnly ? true : undefined,
      festivalSpecial: this.festivalOnly ? true : undefined,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      sort: this.sortBy,
      page: this.page(),
      size: 12
    }).subscribe({
      next: (r) => {
        this.products.set(r.data?.content || []);
        this.totalPages.set(r.data?.totalPages || 0);
        this.totalElements.set(r.data?.totalElements || 0);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  applyFilters(): void {
    this.page.set(0);
    this.loadProducts();
  }

  resetFilters(): void {
    this.search = '';
    this.selectedCategory = '';
    this.sortBy = 'featured';
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.bestSellerOnly = false;
    this.festivalOnly = false;
    this.inStockOnly = false;
    this.router.navigate(['/products']);
    this.loadProducts();
  }

  goPage(p: number): void {
    this.page.set(p);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  quickAdd(variantId: string): void {
    this.quickViewProduct.set(null);
    this.cart.addItem(variantId, 1, true).subscribe();
  }
}
