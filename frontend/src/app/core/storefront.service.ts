import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ApiResponse,
  Category,
  CheckoutResponse,
  CustomerAddress,
  DeliverySlot,
  HomepageBanner,
  Order,
  PageResponse,
  Product,
  ProductReview,
  StoreLocation
} from './models';

@Injectable({ providedIn: 'root' })
export class StorefrontService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  readonly settings = signal<Record<string, string>>({});
  readonly wishlistIds = signal<Set<string>>(new Set());

  loadSettings(): Observable<ApiResponse<Record<string, string>>> {
    return this.http.get<ApiResponse<Record<string, string>>>(`${this.api}/content/settings`).pipe(
      tap((res) => this.settings.set(res.data || {}))
    );
  }

  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.http.get<ApiResponse<Category[]>>(`${this.api}/categories`);
  }

  getProducts(filters: Record<string, string | number | boolean | undefined> = {}): Observable<ApiResponse<PageResponse<Product>>> {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(filters)) {
      if (v !== undefined && v !== null && v !== '') {
        params = params.set(k, String(v));
      }
    }
    return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.api}/products`, { params });
  }

  getProductBySlug(slug: string): Observable<ApiResponse<Product>> {
    return this.http.get<ApiResponse<Product>>(`${this.api}/products/${slug}`);
  }

  getRelatedProducts(slug: string): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.api}/products/${slug}/related`);
  }

  getProductReviews(productId: string): Observable<ApiResponse<ProductReview[]>> {
    return this.http.get<ApiResponse<ProductReview[]>>(`${this.api}/products/${productId}/reviews`);
  }

  addProductReview(productId: string, body: { rating: number; title?: string; comment: string; location?: string }): Observable<ApiResponse<ProductReview>> {
    return this.http.post<ApiResponse<ProductReview>>(`${this.api}/products/${productId}/reviews`, body);
  }

  getRecentReviews(): Observable<ApiResponse<ProductReview[]>> {
    return this.http.get<ApiResponse<ProductReview[]>>(`${this.api}/content/reviews`);
  }

  getBanners(): Observable<ApiResponse<HomepageBanner[]>> {
    return this.http.get<ApiResponse<HomepageBanner[]>>(`${this.api}/content/banners`);
  }

  subscribeNewsletter(email: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.api}/content/newsletter`, { email });
  }

  getStores(): Observable<ApiResponse<StoreLocation[]>> {
    return this.http.get<ApiResponse<StoreLocation[]>>(`${this.api}/stores`);
  }

  checkPincode(pincode: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.api}/delivery/check`, { params: { pincode } });
  }

  getDeliverySlots(): Observable<ApiResponse<DeliverySlot[]>> {
    return this.http.get<ApiResponse<DeliverySlot[]>>(`${this.api}/delivery/slots`);
  }

  checkout(payload: any, idempotencyKey: string): Observable<ApiResponse<CheckoutResponse>> {
    return this.http.post<ApiResponse<CheckoutResponse>>(`${this.api}/checkout`, payload, {
      headers: { 'X-Idempotency-Key': idempotencyKey }
    });
  }

  verifyPayment(payload: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }): Observable<ApiResponse<Order>> {
    return this.http.post<ApiResponse<Order>>(`${this.api}/payments/verify`, payload);
  }

  trackOrder(orderNumber: string): Observable<ApiResponse<Order>> {
    return this.http.get<ApiResponse<Order>>(`${this.api}/orders/track/${encodeURIComponent(orderNumber)}`);
  }

  getMyOrders(page = 0, size = 10): Observable<ApiResponse<PageResponse<Order>>> {
    return this.http.get<ApiResponse<PageResponse<Order>>>(`${this.api}/orders`, { params: { page, size } });
  }

  getProfile(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.api}/account/profile`);
  }

  updateProfile(body: any): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.api}/account/profile`, body);
  }

  getAddresses(): Observable<ApiResponse<CustomerAddress[]>> {
    return this.http.get<ApiResponse<CustomerAddress[]>>(`${this.api}/account/addresses`);
  }

  addAddress(body: any): Observable<ApiResponse<CustomerAddress>> {
    return this.http.post<ApiResponse<CustomerAddress>>(`${this.api}/account/addresses`, body);
  }

  deleteAddress(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/account/addresses/${id}`);
  }

  getWishlist(): Observable<ApiResponse<Product[]>> {
    return this.http.get<ApiResponse<Product[]>>(`${this.api}/account/wishlist`).pipe(
      tap((res) => this.wishlistIds.set(new Set((res.data || []).map((p) => p.id))))
    );
  }

  toggleWishlist(productId: string): Observable<ApiResponse<{ wishlisted: boolean; count: number }>> {
    return this.http.post<ApiResponse<{ wishlisted: boolean; count: number }>>(`${this.api}/account/wishlist/${productId}`, {}).pipe(
      tap((res) => {
        const next = new Set(this.wishlistIds());
        if (res.data.wishlisted) next.add(productId);
        else next.delete(productId);
        this.wishlistIds.set(next);
      })
    );
  }
}
