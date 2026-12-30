import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Category, Order, PageResponse, Product, StoreLocation } from './models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/admin`;

  getDashboard(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.base}/dashboard`);
  }

  // Categories
  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.http.get<ApiResponse<Category[]>>(`${this.base}/categories`);
  }
  createCategory(body: any): Observable<ApiResponse<Category>> {
    return this.http.post<ApiResponse<Category>>(`${this.base}/categories`, body);
  }
  updateCategory(id: string, body: any): Observable<ApiResponse<Category>> {
    return this.http.put<ApiResponse<Category>>(`${this.base}/categories/${id}`, body);
  }

  // Products
  getProducts(page = 0, size = 25): Observable<ApiResponse<PageResponse<Product>>> {
    return this.http.get<ApiResponse<PageResponse<Product>>>(`${this.base}/products`, { params: { page, size } });
  }
  createProduct(body: any): Observable<ApiResponse<Product>> {
    return this.http.post<ApiResponse<Product>>(`${this.base}/products`, body);
  }
  updateProduct(id: string, body: any): Observable<ApiResponse<Product>> {
    return this.http.put<ApiResponse<Product>>(`${this.base}/products/${id}`, body);
  }
  archiveProduct(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/products/${id}`);
  }

  // Inventory
  getInventory(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/inventory`);
  }
  adjustInventory(variantId: string, body: { delta: number; lowStockThreshold?: number; reason: string }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/inventory/${variantId}/adjust`, body);
  }

  // Orders
  getOrders(status?: string, q?: string, page = 0, size = 20): Observable<ApiResponse<PageResponse<Order>>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) params = params.set('status', status);
    if (q) params = params.set('q', q);
    return this.http.get<ApiResponse<PageResponse<Order>>>(`${this.base}/orders`, { params });
  }
  updateOrderStatus(orderId: string, status: string, note: string): Observable<ApiResponse<Order>> {
    return this.http.patch<ApiResponse<Order>>(`${this.base}/orders/${orderId}/status`, { status, note });
  }
  cancelOrder(orderId: string, reason: string): Observable<ApiResponse<Order>> {
    return this.http.post<ApiResponse<Order>>(`${this.base}/orders/${orderId}/cancel`, { reason });
  }
  refundOrder(orderId: string, reason: string, amount?: number): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/orders/${orderId}/refund`, { reason, amount });
  }

  // Customers
  getCustomers(q?: string, page = 0, size = 20): Observable<ApiResponse<PageResponse<any>>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (q) params = params.set('q', q);
    return this.http.get<ApiResponse<PageResponse<any>>>(`${this.base}/customers`, { params });
  }
  toggleCustomerStatus(id: string, active: boolean): Observable<ApiResponse<void>> {
    return this.http.patch<ApiResponse<void>>(`${this.base}/customers/${id}/status`, { active });
  }

  // Coupons
  getCoupons(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/coupons`);
  }
  createCoupon(body: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/coupons`, body);
  }
  deleteCoupon(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/coupons/${id}`);
  }

  // Stores & Delivery Zones
  getStores(): Observable<ApiResponse<StoreLocation[]>> {
    return this.http.get<ApiResponse<StoreLocation[]>>(`${this.base}/stores`);
  }
  updateStore(id: string, body: any): Observable<ApiResponse<StoreLocation>> {
    return this.http.put<ApiResponse<StoreLocation>>(`${this.base}/stores/${id}`, body);
  }
  getDeliveryZones(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/delivery-zones`);
  }
  saveDeliveryZone(body: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/delivery-zones`, body);
  }

  // CMS & Settings
  getBanners(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/banners`);
  }
  saveBanner(body: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/banners`, body);
  }
  getSettings(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/settings`);
  }
  updateSettings(updates: Record<string, string>): Observable<ApiResponse<any[]>> {
    return this.http.put<ApiResponse<any[]>>(`${this.base}/settings`, updates);
  }

  // Reports
  downloadOrdersCsv(): Observable<Blob> {
    return this.http.get(`${this.base}/reports/orders/csv`, { responseType: 'blob' });
  }
  downloadOrdersXlsx(): Observable<Blob> {
    return this.http.get(`${this.base}/reports/orders/xlsx`, { responseType: 'blob' });
  }
}
