import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'Gajendra Vilas – Raja Sweets & Snacks | Virudhunagar Since 1978'
  },
  {
    path: 'quick-order',
    loadComponent: () => import('./features/quick-order/quick-order.component').then((m) => m.QuickOrderComponent),
    title: 'Quick Order Menu | Gajendra Vilas'
  },
  {
    path: 'products',
    loadComponent: () => import('./features/catalog/product-list.component').then((m) => m.ProductListComponent),
    title: 'Shop Sweets & Snacks | Gajendra Vilas'
  },
  {
    path: 'product/:slug',
    loadComponent: () => import('./features/catalog/product-detail.component').then((m) => m.ProductDetailComponent),
    title: 'Product Details | Gajendra Vilas'
  },
  {
    path: 'cart',
    loadComponent: () => import('./features/cart/cart-page.component').then((m) => m.CartPageComponent),
    title: 'Shopping Bag | Gajendra Vilas'
  },
  {
    path: 'checkout',
    loadComponent: () => import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent),
    title: 'Secure Checkout | Gajendra Vilas'
  },
  {
    path: 'account/login',
    loadComponent: () => import('./features/account/auth-pages.component').then((m) => m.AuthPagesComponent),
    title: 'Sign In | Gajendra Vilas'
  },
  {
    path: 'account',
    canActivate: [authGuard],
    loadComponent: () => import('./features/account/account.component').then((m) => m.AccountComponent),
    title: 'My Account | Gajendra Vilas'
  },
  {
    path: 'account/wishlist',
    canActivate: [authGuard],
    data: { defaultTab: 'wishlist' },
    loadComponent: () => import('./features/account/account.component').then((m) => m.AccountComponent),
    title: 'My Wishlist | Gajendra Vilas'
  },
  {
    path: 'stores',
    loadComponent: () => import('./features/stores/static-pages.component').then((m) => m.StoresPageComponent),
    title: 'Virudhunagar Stores | Gajendra Vilas'
  },
  {
    path: 'track-order',
    loadComponent: () => import('./features/stores/static-pages.component').then((m) => m.TrackOrderPageComponent),
    title: 'Track Order | Gajendra Vilas'
  },
  {
    path: 'about',
    loadComponent: () => import('./features/stores/static-pages.component').then((m) => m.AboutPageComponent),
    title: 'Our 1978 Heritage | Gajendra Vilas'
  },
  {
    path: 'policies',
    loadComponent: () => import('./features/stores/static-pages.component').then((m) => m.PoliciesPageComponent),
    title: 'Shipping & Freshness Policy | Gajendra Vilas'
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
    title: 'Admin Dashboard | Gajendra Vilas'
  },
  { path: '**', redirectTo: '' }
];
