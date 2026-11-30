import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenStorageService } from '../services/token-storage.service';

export const guestGuard: CanActivateFn = () => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);

  if (!tokenStorage.isAuthenticated()) {
    return true;
  }

  const isSystemAdmin = tokenStorage.user()?.roles.includes('ADMIN_SYS') ?? false;
  return router.createUrlTree([isSystemAdmin ? '/organizations' : '/dashboard']);
};