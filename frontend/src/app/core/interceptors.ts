import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const cart = inject(CartService);

  let headers = req.headers.set('X-Guest-Token', cart.getGuestToken());
  const token = auth.getAccessToken();
  if (token && !req.url.includes('/auth/refresh')) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  const cloned = req.clone({ headers });

  return next(cloned).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && auth.getRefreshToken() && !req.url.includes('/auth/')) {
        return auth.refresh().pipe(
          switchMap((res) => {
            const retried = req.clone({
              headers: headers.set('Authorization', `Bearer ${res.data.accessToken}`)
            });
            return next(retried);
          }),
          catchError((refreshErr) => {
            auth.clearSession();
            return throwError(() => refreshErr);
          })
        );
      }
      return throwError(() => err);
    })
  );
};
