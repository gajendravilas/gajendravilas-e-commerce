import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HeaderComponent } from './shared/header.component';
import { FooterComponent } from './shared/footer.component';
import { CartDrawerComponent } from './shared/cart-drawer.component';
import { ToastContainerComponent } from './shared/toast-container.component';
import { StorefrontService } from './core/storefront.service';
import { CartService } from './core/cart.service';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, CartDrawerComponent, ToastContainerComponent],
  template: `
    @if (!isAdminRoute) {
      <gv-header />
    }
    <router-outlet />
    @if (!isAdminRoute) {
      <gv-footer />
      <gv-cart-drawer />
    }
    <gv-toasts />
  `
})
export class App implements OnInit {
  private readonly router = inject(Router);
  private readonly storefront = inject(StorefrontService);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);

  isAdminRoute = false;

  ngOnInit(): void {
    this.isAdminRoute = this.router.url.startsWith('/admin');
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.isAdminRoute = this.router.url.startsWith('/admin');
    });

    this.storefront.loadSettings().subscribe({ error: () => {} });
    this.cart.refreshCart().subscribe({ error: () => {} });
    if (this.auth.isAuthenticated()) {
      this.storefront.getWishlist().subscribe({ error: () => {} });
    }
  }
}
