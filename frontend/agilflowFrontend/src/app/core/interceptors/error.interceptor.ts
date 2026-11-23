import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ProblemDetail, ValidationErrors } from '../../shared/models/enums';
import { ToastService } from '../services/toast.service';
import { TokenStorageService } from '../services/token-storage.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const toast = inject(ToastService);
  const tokenStorage = inject(TokenStorageService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !request.url.includes('/api/auth/login')) {
        tokenStorage.clear();
        router.navigate(['/login']);
        toast.error('Votre session a expiré. Veuillez vous reconnecter.');
        return throwError(() => error);
      }

      toast.error(extractMessage(error));
      return throwError(() => error);
    }),
  );
};

function extractMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.';
  }

  const body = error.error;

  if (body && typeof body === 'object') {
    if ('detail' in body) {
      return (body as ProblemDetail).detail ?? 'Une erreur est survenue.';
    }

    if ('errors' in body && Array.isArray((body as ProblemDetail).errors)) {
      const messages = (body as ProblemDetail).errors!.map((item) => item.message).filter(Boolean);
      if (messages.length) {
        return messages.join(' · ');
      }
    }

    const validation = body as ValidationErrors;
    const entries = Object.entries(validation).filter(([, value]) => typeof value === 'string');
    if (entries.length) {
      return entries.map(([field, message]) => `${field} : ${message}`).join(' · ');
    }
  }

  if (error.status === 403) {
    return "Vous n'avez pas les droits nécessaires pour cette action.";
  }

  return error.message || 'Une erreur est survenue.';
}
