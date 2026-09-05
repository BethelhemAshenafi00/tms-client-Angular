import { inject } from '@angular/core';
import {
  HttpInterceptorFn
} from '@angular/common/http';

import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (
  req,
  next
) => {

  const auth = inject(AuthService);

  const token = auth.getAccessToken();

  // No token → send request normally
  if (!token) {
    return next(req);
  }

  // Add JWT Bearer token
  const clonedRequest = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(clonedRequest);
};
