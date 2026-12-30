import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Cart } from './models';
import { ToastService } from './toast.service';

const GUEST_TOKEN_KEY = 'gv_guest_cart_token';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(ToastService);
  private readonly base = `${environment.apiBaseUrl}/cart`;

  readonly cart = signal<Cart | null>(null);
  readonly drawerOpen = signal<boolean>(false);
  readonly loading = signal<boolean>(false);

  readonly itemCount = computed(() => this.cart()?.totalItemCount ?? 0);

  getGuestToken(): string {
    let token = localStorage.getItem(GUEST_TOKEN_KEY);
    if (!token) {
      token = crypto.randomUUID ? crypto.randomUUID() : `gv-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(GUEST_TOKEN_KEY, token);
    }
    return token;
  }

  openDrawer(): void {
    this.drawerOpen.set(true);
    this.refreshCart().subscribe({ error: () => {} });
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  refreshCart(): Observable<ApiResponse<Cart>> {
    this.loading.set(true);
    return this.http.get<ApiResponse<Cart>>(this.base).pipe(
      tap({
        next: (res) => {
          this.syncCart(res.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      })
    );
  }

  addItem(variantId: string, quantity = 1, openDrawerAfter = true): Observable<ApiResponse<Cart>> {
    return this.http.post<ApiResponse<Cart>>(`${this.base}/items`, { variantId, quantity }).pipe(
      tap((res) => {
        this.syncCart(res.data);
        this.toast.success(res.message || 'Added to shopping bag');
        if (openDrawerAfter) {
          this.drawerOpen.set(true);
        }
      })
    );
  }

  updateItem(itemId: string, quantity: number, newVariantId?: string): Observable<ApiResponse<Cart>> {
    return this.http.put<ApiResponse<Cart>>(`${this.base}/items/${itemId}`, { quantity, newVariantId }).pipe(
      tap((res) => this.syncCart(res.data))
    );
  }

  removeItem(itemId: string): Observable<ApiResponse<Cart>> {
    return this.http.delete<ApiResponse<Cart>>(`${this.base}/items/${itemId}`).pipe(
      tap((res) => {
        this.syncCart(res.data);
        this.toast.show('Item removed from bag', 'info');
      })
    );
  }

  applyCoupon(couponCode: string): Observable<ApiResponse<Cart>> {
    return this.http.post<ApiResponse<Cart>>(`${this.base}/coupon`, { couponCode }).pipe(
      tap((res) => {
        this.syncCart(res.data);
        this.toast.success(couponCode ? `Coupon ${couponCode.toUpperCase()} applied` : 'Coupon removed');
      })
    );
  }

  private syncCart(c: Cart): void {
    if (c.guestToken) {
      localStorage.setItem(GUEST_TOKEN_KEY, c.guestToken);
    }
    this.cart.set(c);
  }
}
