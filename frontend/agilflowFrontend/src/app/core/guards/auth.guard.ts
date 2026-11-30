import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenStorageService } from '../services/token-storage.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);

  if (!tokenStorage.isAuthenticated()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  const isSystemAdmin = tokenStorage.user()?.roles.includes('ADMIN_SYS') ?? false;
  if (isSystemAdmin && !state.url.startsWith('/organizations')) {
    return router.createUrlTree(['/organizations']);
  }

  return true;
};