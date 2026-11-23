import { HttpInterceptorFn, HttpXsrfTokenExtractor } from '@angular/common/http';
import { inject } from '@angular/core';

export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenExtractor = inject(HttpXsrfTokenExtractor);
  const csrfToken = tokenExtractor.getToken();

  // 1. Force l'envoi et la réception des cookies sur toutes les requêtes vers localhost:8080
  let modifiedReq = req.clone({
    withCredentials: true,
  });

  // 2. Ajoute le header X-XSRF-TOKEN sur les requêtes mutantes (POST, PUT, PATCH, DELETE)
  const isMutatingMethod = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());

  if (csrfToken && isMutatingMethod && !modifiedReq.headers.has('X-XSRF-TOKEN')) {
    modifiedReq = modifiedReq.clone({
      headers: modifiedReq.headers.set('X-XSRF-TOKEN', csrfToken),
    });
  }

  return next(modifiedReq);
};
