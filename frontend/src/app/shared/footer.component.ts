import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../core/storefront.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'gv-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <footer class="gv-footer">
      <div class="gv-container">
        <div class="gv-footer__grid">
          <!-- Brand Block -->
          <div class="gv-footer__brand">
            <div class="gv-footer__logo-row">
              <img [src]="storefront.settings()['brand.logo_url'] || 'https://www.gajendravilas.com/assets/logo.png'" alt="Gajendra Vilas Logo" />
              <div>
                <h3 class="gv-serif">Gajendra Vilas</h3>
                <span>RAJA SWEETS & SNACKS • EST. 1978</span>
              </div>
            </div>
            <p>
              Born in Virudhunagar. Loved Everywhere. Crafting authentic Tamil sweets, pure cow ghee confections, and traditional savouries with zero preservatives since 1978.
            </p>
            <div class="gv-footer__socials">
              <a [href]="storefront.settings()['brand.instagram_url'] || 'https://www.instagram.com/gajendravilas.in'" target="_blank" rel="noopener" aria-label="Instagram">IG</a>
              <a [href]="storefront.settings()['brand.facebook_url'] || 'https://www.facebook.com/share/1EgQY5n74m/'" target="_blank" rel="noopener" aria-label="Facebook">FB</a>
              <a [href]="storefront.settings()['brand.whatsapp_url'] || 'https://api.ownchat.app/qr-code/redirect/ksp7VEymdB'" target="_blank" rel="noopener" aria-label="WhatsApp">WA</a>
            </div>
          </div>

          <!-- Newsletter Block (Gemini Reference Pattern) -->
          <div class="gv-footer__news">
            <h4 class="gv-serif">Join Our Newsletter</h4>
            <p>Receive festive pre-order alerts, Deepavali hamper launches, and heritage kitchen updates.</p>
            <form (ngSubmit)="subscribe()" class="gv-news-form">
              <input type="email" [(ngModel)]="email" name="newsletterEmail" placeholder="Your email address" required />
              <button type="submit" [disabled]="subscribing()" aria-label="Subscribe">→</button>
            </form>
          </div>

          <!-- Quick Links -->
          <div class="gv-footer__col">
            <h4 class="gv-serif">Quick Links</h4>
            <a routerLink="/products">All Sweets & Snacks</a>
            <a [routerLink]="['/products']" [queryParams]="{ category: 'halwa' }">Halwa Collection</a>
            <a [routerLink]="['/products']" [queryParams]="{ category: 'ghee-sweets' }">Ghee Sweets</a>
            <a [routerLink]="['/products']" [queryParams]="{ category: 'gift-boxes' }">Royal Gift Boxes</a>
            <a routerLink="/stores">Virudhunagar Stores</a>
            <a routerLink="/about">Our 1978 Story</a>
          </div>

          <!-- Customer Care -->
          <div class="gv-footer__col">
            <h4 class="gv-serif">Customer Care</h4>
            <a routerLink="/track-order">Track Your Order</a>
            <a routerLink="/account">My Account & Orders</a>
            <a routerLink="/policies">Shipping & Freshness Policy</a>
            <a [href]="storefront.settings()['brand.whatsapp_url'] || 'https://api.ownchat.app/qr-code/redirect/ksp7VEymdB'" target="_blank" rel="noopener">WhatsApp Support</a>
            <p class="gv-footer__addr">
              <strong>Head Office:</strong><br/>
              {{ storefront.settings()['brand.head_office_address'] || '40P, Keelakadai Street, Virudhunagar, Tamilnadu - 626001' }}<br/>
              {{ storefront.settings()['brand.whatsapp_number'] || '+91 93459 60019' }}
            </p>
          </div>
        </div>

        <div class="gv-footer__bottom">
          <span>© {{ currentYear }} Gajendra Vilas – Raja Sweets & Snacks, Virudhunagar. All rights reserved.</span>
          <button class="gv-scroll-top" (click)="scrollTop()" aria-label="Scroll to top">↑</button>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .gv-footer {
      background: var(--gv-surface-dark);
      color: var(--gv-text-on-dark-muted);
      padding: 56px 0 28px;
      border-top: 3px solid var(--gv-accent-gold);
    }
    .gv-footer__grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 36px;
      @media (min-width: 768px) { grid-template-columns: repeat(2, 1fr); }
      @media (min-width: 1024px) { grid-template-columns: 1.4fr 1.2fr 0.8fr 1fr; }
    }
    .gv-footer__logo-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
      img {
        width: 46px;
        height: 46px;
        border-radius: 50%;
        background: var(--gv-bg-cream);
        padding: 3px;
        border: 1px solid var(--gv-accent-gold);
      }
      h3 { color: #fff; margin: 0; font-size: 1.3rem; }
      span { font-size: 10px; letter-spacing: 0.14em; color: var(--gv-accent-gold); }
    }
    .gv-footer__brand p, .gv-footer__news p {
      font-size: 0.86rem;
      line-height: 1.6;
      margin: 0 0 18px;
    }
    .gv-footer__socials {
      display: flex;
      gap: 10px;
      a {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.14);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 0.72rem;
        font-weight: 700;
        transition: all var(--gv-transition);
        &:hover { background: var(--gv-accent-primary); border-color: var(--gv-accent-primary); }
      }
    }
    .gv-footer h4 {
      color: #fff;
      font-size: 1.12rem;
      margin: 0 0 14px;
    }
    .gv-news-form {
      display: flex;
      gap: 8px;
      input {
        flex: 1;
        padding: 11px 14px;
        border-radius: var(--gv-radius-sm);
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.07);
        color: #fff;
        font-size: 0.88rem;
        &::placeholder { color: var(--gv-text-on-dark-muted); }
      }
      button {
        width: 44px;
        border: none;
        border-radius: var(--gv-radius-sm);
        background: var(--gv-accent-primary);
        color: #fff;
        font-size: 1.1rem;
        cursor: pointer;
        &:hover { background: var(--gv-accent-primary-hover); }
      }
    }
    .gv-footer__col {
      display: flex;
      flex-direction: column;
      gap: 9px;
      a {
        font-size: 0.86rem;
        transition: color var(--gv-transition);
        &:hover { color: var(--gv-accent-amber); }
      }
    }
    .gv-footer__addr {
      margin-top: 10px;
      font-size: 0.8rem;
      line-height: 1.55;
      color: var(--gv-text-on-dark-muted);
      strong { color: #fff; }
    }
    .gv-footer__bottom {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      font-size: 0.8rem;
    }
    .gv-scroll-top {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.06);
      color: #fff;
      cursor: pointer;
      &:hover { background: var(--gv-accent-primary); border-color: var(--gv-accent-primary); }
    }
  `]
})
export class FooterComponent {
  readonly storefront = inject(StorefrontService);
  private readonly toast = inject(ToastService);

  email = '';
  readonly subscribing = signal(false);
  readonly currentYear = new Date().getFullYear();

  subscribe(): void {
    if (!this.email.trim()) return;
    this.subscribing.set(true);
    this.storefront.subscribeNewsletter(this.email.trim()).subscribe({
      next: () => {
        this.subscribing.set(false);
        this.email = '';
        this.toast.success('Thank you for subscribing to Gajendra Vilas!');
      },
      error: () => {
        this.subscribing.set(false);
        this.toast.error('Please enter a valid email address.');
      }
    });
  }

  scrollTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
