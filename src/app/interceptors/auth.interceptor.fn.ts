import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.getAccessToken();

  // ⛔ Skip auth APIs
  if (req.url.includes('/auth/login') || req.url.includes('/auth/refresh')) {
    return next(req);
  }

  // 1️⃣ Attach access token
  const authReq = token
    ? req.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {

      // 2️⃣ Handle expired JWT
      if (error.status === 401) {

        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          return authService.refreshToken().pipe(
            switchMap(tokens => {
              isRefreshing = false;

              authService.storeTokens(
                tokens.accessToken,
                tokens.refreshToken
              );

              refreshTokenSubject.next(tokens.accessToken);

              // 3️⃣ Retry original request
              return next(
                req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${tokens.accessToken}`
                  }
                })
              );
            }),
            catchError(err => {
              isRefreshing = false;
              authService.logout();
              return throwError(() => err);
            })
          );
        }

        // ⏳ Wait for refresh if already in progress
        return refreshTokenSubject.pipe(
          filter(t => t !== null),
          take(1),
          switchMap(newToken =>
            next(
              req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`
                }
              })
            )
          )
        );
      }

      return throwError(() => error);
    })
  );
};
