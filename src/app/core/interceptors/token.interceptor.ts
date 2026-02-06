import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const notificationService = inject(NotificationService);

    const token = authService.getToken();

    // Clone request and add auth header if token exists
    let authReq = req;
    if (token) {
        authReq = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
    }

    return next(authReq).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                // Token expired or invalid
                authService.logout();
                notificationService.error('Session Expired', 'Please log in again.');
                router.navigate(['/login']);
            } else if (error.status === 403) {
                notificationService.error('Access Denied', 'You do not have permission to perform this action.');
            } else if (error.status === 0) {
                notificationService.error('Connection Error', 'Unable to connect to the server. Please check your internet connection.');
            } else if (error.status >= 500) {
                notificationService.error('Server Error', 'Something went wrong. Please try again later.');
            }

            return throwError(() => error);
        })
    );
};
