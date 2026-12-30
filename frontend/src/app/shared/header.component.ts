import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { StorefrontService } from '../core/storefront.service';
import { I18nService } from '../core/i18n.service';

@Component({
  selector: 'gv-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <!-- Announcement Bar -->
    <div class="gv-announce">
      <div class="gv-container gv-announce__inner">
        <span>{{ storefront.settings()['brand.announcement_bar'] || 'Freshly Prepared Daily in Virudhunagar • Free Local Delivery Above ₹500 • Use Code GV1978' }}</span>
        <a [href]="storefront.settings()['brand.whatsapp_url'] || 'https://api.ownchat.app/qr-code/redirect/ksp7VEymdB'" target="_blank" rel="noopener" class="gv-announce__wa">
          WhatsApp: {{ storefront.settings()['brand.whatsapp_number'] || '+91 93459 60019' }}
        </a>
      </div>
    </div>

    <!-- Sticky Luxury Editorial Header -->
    <header class="gv-header">
      <div class="gv-container gv-header__inner">
        <div class="gv-header__left">
          <button class="gv-icon-btn gv-mobile-only" (click)="drawerOpen.set(true)" aria-label="Open menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
          </button>

          <a routerLink="/" class="gv-brand">
            <img [src]="storefront.settings()['brand.logo_url'] || 'https://www.gajendravilas.com/assets/logo.png'" alt="Gajendra Vilas Logo" class="gv-brand__logo" />
            <div class="gv-brand__text">
              <span class="gv-brand__name gv-serif">Gajendra Vilas</span>
              <span class="gv-brand__sub">{{ i18n.t('brandSub') }}</span>
            </div>
          </a>
        </div>

        <nav class="gv-nav gv-desktop-only" aria-label="Primary navigation">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">{{ i18n.t('home') }}</a>
          <a routerLink="/quick-order" routerLinkActive="active" class="gv-nav__quick">⚡ {{ i18n.t('quickOrder') }}</a>
          <a routerLink="/products" routerLinkActive="active">{{ i18n.t('shopAll') }}</a>
          <a [routerLink]="['/products']" [queryParams]="{ category: 'ghee-sweets' }">{{ i18n.t('gheeSweets') }}</a>
          <a [routerLink]="['/products']" [queryParams]="{ category: 'halwa' }">{{ i18n.t('halwa') }}</a>
          <a [routerLink]="['/products']" [queryParams]="{ category: 'savouries' }">{{ i18n.t('savouries') }}</a>
          <a routerLink="/stores" routerLinkActive="active">{{ i18n.t('stores') }}</a>
          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="gv-nav__admin">Admin</a>
          }
        </nav>

        <div class="gv-header__actions">
          <button class="gv-lang-btn" (click)="i18n.toggle()" [attr.aria-label]="'Switch language'">
            {{ i18n.lang() === 'en' ? 'தமிழ்' : 'EN' }}
          </button>
          <button class="gv-icon-btn" (click)="searchOpen.set(!searchOpen())" aria-label="Search products">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </button>

          <a routerLink="/account/wishlist" class="gv-icon-btn" aria-label="Wishlist">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </a>

          <a [routerLink]="auth.isAuthenticated() ? '/account' : '/account/login'" class="gv-icon-btn" aria-label="Account">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </a>

          <button class="gv-icon-btn gv-bag-btn" (click)="cart.openDrawer()" aria-label="Open shopping bag">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            <span class="gv-bag-badge">{{ cart.itemCount() }}</span>
          </button>
        </div>
      </div>

      <!-- Expandable Search Bar -->
      @if (searchOpen()) {
        <div class="gv-search-bar">
          <div class="gv-container">
            <form (ngSubmit)="submitSearch()" class="gv-search-form">
              <input type="search" [(ngModel)]="searchQuery" name="q" placeholder="Search Tirunelveli Halwa, Mysore Pak, Kaju Katli, Kara Sevu..." autofocus />
              <button type="submit" class="gv-btn gv-btn--dark gv-btn--sm">Search</button>
              <button type="button" class="gv-icon-btn" (click)="searchOpen.set(false)" aria-label="Close search">✕</button>
            </form>
          </div>
        </div>
      }
    </header>

    <!-- Slide-Over Left Mobile Navigation Drawer (Gemini Reference Pattern) -->
    @if (drawerOpen()) {
      <div class="gv-drawer-backdrop" (click)="drawerOpen.set(false)"></div>
      <aside class="gv-nav-drawer" aria-label="Mobile Navigation">
        <div class="gv-nav-drawer__head">
          <div class="gv-brand">
            <img [src]="storefront.settings()['brand.logo_url'] || 'https://www.gajendravilas.com/assets/logo.png'" alt="Gajendra Vilas" class="gv-brand__logo" />
            <div class="gv-brand__text">
              <span class="gv-brand__name gv-serif">Gajendra Vilas</span>
              <span class="gv-brand__sub">RAJA SWEETS & SNACKS</span>
            </div>
          </div>
          <button class="gv-icon-btn" (click)="drawerOpen.set(false)" aria-label="Close menu">✕</button>
        </div>

        <div class="gv-nav-drawer__links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="drawerOpen.set(false)">
            <span>{{ i18n.t('home') }}</span><span>→</span>
          </a>
          <a routerLink="/quick-order" routerLinkActive="active" (click)="drawerOpen.set(false)">
            <span>⚡ {{ i18n.t('quickOrder') }}</span><span>→</span>
          </a>
          <a routerLink="/products" routerLinkActive="active" (click)="drawerOpen.set(false)">
            <span>Shop All Sweets & Snacks</span><span>→</span>
          </a>
          <a [routerLink]="['/products']" [queryParams]="{ category: 'ghee-sweets' }" (click)="drawerOpen.set(false)">
            <span>Heritage Ghee Sweets</span><span>→</span>
          </a>
          <a [routerLink]="['/products']" [queryParams]="{ category: 'gift-boxes' }" (click)="drawerOpen.set(false)">
            <span>Royal Gift Hampers</span><span>→</span>
          </a>
          <a routerLink="/stores" routerLinkActive="active" (click)="drawerOpen.set(false)">
            <span>Virudhunagar Stores</span><span>→</span>
          </a>
          <a routerLink="/about" routerLinkActive="active" (click)="drawerOpen.set(false)">
            <span>Our 1978 Heritage</span><span>→</span>
          </a>
          <a routerLink="/track-order" routerLinkActive="active" (click)="drawerOpen.set(false)">
            <span>Track Order</span><span>→</span>
          </a>
          <a [routerLink]="auth.isAuthenticated() ? '/account' : '/account/login'" (click)="drawerOpen.set(false)">
            <span>{{ auth.isAuthenticated() ? 'My Account' : 'Sign In / Register' }}</span><span>→</span>
          </a>
          @if (auth.isAdmin()) {
            <a routerLink="/admin" (click)="drawerOpen.set(false)">
              <span>Admin Dashboard</span><span>→</span>
            </a>
          }
        </div>

        <div class="gv-nav-drawer__promo">
          <span class="gv-eyebrow">HERITAGE OFFER</span>
          <h4>10% Off with GV1978</h4>
          <p>On orders above ₹500 across Virudhunagar & Tamil Nadu.</p>
        </div>
      </aside>
    }

    <!-- Sticky Mobile Bottom Navigation Bar (Tamil Nadu Local Mobile App Flow) -->
    <nav class="gv-mobile-bar" aria-label="Quick mobile navigation">
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
        <span>🏠</span><small>{{ i18n.t('home') }}</small>
      </a>
      <a routerLink="/quick-order" routerLinkActive="active">
        <span>⚡</span><small>{{ i18n.t('quickOrder') }}</small>
      </a>
      <a routerLink="/products" routerLinkActive="active">
        <span>🍬</span><small>{{ i18n.t('shopAll') }}</small>
      </a>
      <button type="button" (click)="cart.openDrawer()">
        <span>🛍️</span><small>Bag ({{ cart.itemCount() }})</small>
      </button>
      <a href="https://wa.me/919345960019?text=Vanakkam%20Gajendra%20Vilas!%20I%20would%20like%20to%20order%20sweets%20%26%20snacks." target="_blank" rel="noopener">
        <span>💬</span><small>WhatsApp</small>
      </a>
    </nav>
  `,
  styles: [`
    .gv-announce {
      background: var(--gv-surface-dark);
      color: var(--gv-text-on-dark-muted);
      font-size: 0.76rem;
      padding: 8px 0;
      border-bottom: 1px solid rgba(217, 159, 38, 0.28);
    }
    .gv-announce__inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .gv-announce__wa {
      color: var(--gv-accent-amber);
      font-weight: 600;
      white-space: nowrap;
    }
    .gv-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(250, 248, 245, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--gv-border-hairline);
    }
    .gv-header__inner {
      height: var(--gv-header-height);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .gv-header__left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .gv-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .gv-brand__logo {
      width: 40px;
      height: 40px;
      object-fit: contain;
      border-radius: 50%;
      background: var(--gv-bg-cream);
      border: 1px solid var(--gv-accent-gold);
      padding: 2px;
    }
    .gv-brand__text {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }
    .gv-brand__name {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gv-surface-dark);
    }
    .gv-brand__sub {
      font-size: 9px;
      letter-spacing: 0.16em;
      color: var(--gv-accent-primary);
      font-weight: 600;
      margin-top: 2px;
    }
    .gv-nav {
      display: flex;
      align-items: center;
      gap: 22px;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--gv-text-body);
    }
    .gv-nav a {
      padding: 6px 2px;
      position: relative;
      transition: color var(--gv-transition);
      &:hover, &.active { color: var(--gv-accent-primary); }
    }
    .gv-nav__quick {
      color: var(--gv-accent-primary) !important;
      font-weight: 700 !important;
    }
    .gv-lang-btn {
      border: 1px solid var(--gv-border-strong);
      background: #fff;
      color: var(--gv-surface-dark);
      border-radius: var(--gv-radius-pill);
      padding: 5px 11px;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      &:hover { border-color: var(--gv-accent-primary); color: var(--gv-accent-primary); }
    }
    .gv-mobile-bar {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 44;
      background: #fff;
      border-top: 1px solid var(--gv-border-hairline);
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      padding: 6px 4px;
      box-shadow: 0 -4px 16px rgba(29, 18, 13, 0.08);
      @media (min-width: 1024px) { display: none; }
      a, button {
        border: none;
        background: transparent;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        color: var(--gv-text-body);
        cursor: pointer;
        padding: 4px 2px;
        span { font-size: 1.05rem; line-height: 1; }
        small { font-size: 0.66rem; font-weight: 600; }
        &.active { color: var(--gv-accent-primary); }
      }
    }
    .gv-nav__admin {
      background: var(--gv-accent-soft);
      color: var(--gv-accent-primary) !important;
      padding: 6px 12px !important;
      border-radius: var(--gv-radius-pill);
      font-weight: 600;
    }
    .gv-header__actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .gv-icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--gv-text-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      transition: background var(--gv-transition);
      &:hover { background: var(--gv-surface-tint); }
    }
    .gv-bag-badge {
      position: absolute;
      top: 3px;
      right: 2px;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 999px;
      background: var(--gv-surface-dark);
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .gv-search-bar {
      background: #fff;
      border-top: 1px solid var(--gv-border-hairline);
      padding: 12px 0;
    }
    .gv-search-form {
      display: flex;
      gap: 10px;
      align-items: center;
      input {
        flex: 1;
        padding: 10px 16px;
        border: 1px solid var(--gv-border-strong);
        border-radius: var(--gv-radius-pill);
        font-size: 0.9rem;
      }
    }
    .gv-desktop-only { display: none; }
    .gv-mobile-only { display: inline-flex; }
    @media (min-width: 1024px) {
      .gv-desktop-only { display: flex; }
      .gv-mobile-only { display: none; }
    }
    .gv-drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(29, 18, 13, 0.5);
      backdrop-filter: blur(2px);
      z-index: 60;
    }
    .gv-nav-drawer {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: min(82vw, 330px);
      background: var(--gv-bg-canvas);
      z-index: 70;
      display: flex;
      flex-direction: column;
      padding: 20px;
      box-shadow: var(--gv-shadow-lg);
    }
    .gv-nav-drawer__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--gv-border-hairline);
    }
    .gv-nav-drawer__links {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 16px 0;
      overflow-y: auto;
      a {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 14px;
        border-radius: var(--gv-radius-md);
        font-weight: 500;
        color: var(--gv-text-primary);
        &.active, &:hover {
          background: var(--gv-accent-soft);
          color: var(--gv-accent-primary);
        }
      }
    }
    .gv-nav-drawer__promo {
      background: linear-gradient(135deg, var(--gv-surface-dark), var(--gv-surface-dark-elevated));
      color: #fff;
      padding: 16px;
      border-radius: var(--gv-radius-lg);
      h4 { color: #fff; margin: 6px 0 4px; font-size: 1.05rem; }
      p { margin: 0; font-size: 0.78rem; color: var(--gv-text-on-dark-muted); }
    }
  `]
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly storefront = inject(StorefrontService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);

  readonly drawerOpen = signal(false);
  readonly searchOpen = signal(false);
  searchQuery = '';

  submitSearch(): void {
    const q = this.searchQuery.trim();
    this.searchOpen.set(false);
    this.router.navigate(['/products'], { queryParams: q ? { search: q } : {} });
  }
}
