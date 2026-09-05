// src/app/app.config.ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';

import { errorInterceptor } from './interceptors/error.interceptor';
import { routes } from './app.routes';
import { credentialsInterceptor } from './interceptors/credentials.interceptor';
import { jwtInterceptor } from './interceptors/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([credentialsInterceptor, 
        jwtInterceptor, 
        errorInterceptor]),
      withXsrfConfiguration({
        cookieName: 'XSRF-TOKEN',   // Cookie name set by .NET server
        headerName: 'X-XSRF-TOKEN'  // Header expected by .NET server
      })
    )
  ]
};