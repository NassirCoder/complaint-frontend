import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        router.navigate(['/login'], {
            queryParams: { returnUrl: route.url.join('/') }
        });
        return false;
    }

    // Check for required roles
    const requiredRoles = route.data['roles'] as UserRole[] | undefined;

    if (requiredRoles && requiredRoles.length > 0) {
        if (!authService.hasAnyRole(requiredRoles)) {
            // Redirect to default route for their role
            router.navigate([authService.getDefaultRoute()]);
            return false;
        }
    }

    return true;
};

export const guestGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isAuthenticated()) {
        router.navigate([authService.getDefaultRoute()]);
        return false;
    }

    return true;
};

export const adminGuard: CanActivateFn = (route) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        router.navigate(['/login']);
        return false;
    }

    if (!authService.isAdmin()) {
        router.navigate([authService.getDefaultRoute()]);
        return false;
    }

    return true;
};

export const technicianGuard: CanActivateFn = (route) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        router.navigate(['/login']);
        return false;
    }

    if (!authService.isTechnician()) {
        router.navigate([authService.getDefaultRoute()]);
        return false;
    }

    return true;
};

export const citizenGuard: CanActivateFn = (route) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        router.navigate(['/login']);
        return false;
    }

    if (!authService.isCitizen()) {
        router.navigate([authService.getDefaultRoute()]);
        return false;
    }

    return true;
};
