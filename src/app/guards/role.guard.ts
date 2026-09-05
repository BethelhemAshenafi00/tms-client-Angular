import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (requiredRole: string): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    // Not logged in at all → send to login page
    if (!auth.currentUser()) {
      return router.createUrlTree(['/login']);
    }

    // Logged in but wrong role → Access Denied
    if (auth.hasRole(requiredRole)) {
      return true;
    }

    return router.createUrlTree(['/unauthorized']);
  };
};
