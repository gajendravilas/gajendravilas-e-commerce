import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, AuthResponse, UserSummary } from './models';

const ACCESS_KEY = 'gv_access_token';
const REFRESH_KEY = 'gv_refresh_token';
const USER_KEY = 'gv_user';

const ADMIN_ROLES = ['SUPER_ADMIN', 'ADMIN', 'STORE_MANAGER', 'INVENTORY_MANAGER', 'ORDER_MANAGER'];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/auth`;

  readonly user = signal<UserSummary | null>(this.loadStoredUser());
  readonly isAuthenticated = computed(() => !!this.user() && !!this.getAccessToken());
  readonly isAdmin = computed(() => {
    const roles = this.user()?.roles ?? [];
    return roles.some((r) => ADMIN_ROLES.includes(r));
  });

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  }

  register(payload: { fullName: string; email: string; password: string; phone?: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/register`, payload).pipe(
      tap((res) => this.persistSession(res.data))
    );
  }

  login(payload: { email: string; password: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/login`, payload).pipe(
      tap((res) => this.persistSession(res.data))
    );
  }

  requestOtp(phone: string): Observable<ApiResponse<{ phone: string; expiresInSeconds: number; existingCustomer: boolean; demoOtp?: string }>> {
    return this.http.post<ApiResponse<{ phone: string; expiresInSeconds: number; existingCustomer: boolean; demoOtp?: string }>>(
      `${this.base}/otp/request`,
      { phone }
    );
  }

  verifyOtp(payload: { phone: string; otp: string; fullName?: string }): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/otp/verify`, payload).pipe(
      tap((res) => this.persistSession(res.data))
    );
  }

  refresh(): Observable<ApiResponse<AuthResponse>> {
    const refreshToken = this.getRefreshToken();
    return this.http.post<ApiResponse<AuthResponse>>(`${this.base}/refresh`, { refreshToken }).pipe(
      tap((res) => this.persistSession(res.data))
    );
  }

  forgotPassword(email: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.base}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.base}/reset-password`, { token, newPassword });
  }

  logout(): void {
    const refreshToken = this.getRefreshToken();
    this.http.post(`${this.base}/logout`, { refreshToken }).subscribe({ error: () => {} });
    this.clearSession();
  }

  clearSession(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }

  private persistSession(auth: AuthResponse): void {
    localStorage.setItem(ACCESS_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_KEY, auth.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
    this.user.set(auth.user);
  }

  private loadStoredUser(): UserSummary | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserSummary) : null;
    } catch {
      return null;
    }
  }
}
