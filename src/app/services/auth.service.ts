// src/app/services/auth.service.ts

import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface TmsUser {
  displayName: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface RegisterResponse {
  message: string;
  errors?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  // Reactive signal tracking current user profile state
  currentUser = signal<TmsUser | null>(null);


  // =====================================================
  // ROLE CHECK
  // =====================================================

  hasRole(role: string): boolean {
    const user = this.currentUser();

    return user?.role === role || user?.role === 'Admin';
  }


  // =====================================================
  // LOGIN
  // =====================================================

  async login(credentials: LoginRequest): Promise<void> {

    // Server sets the HttpOnly tms_auth cookie
    await firstValueFrom(
      this.http.post<TmsUser>(
        '/api/v1/auth/login',
        credentials
      )
    );


    // Browser automatically sends the HttpOnly cookie
    const user = await firstValueFrom(
      this.http.get<TmsUser>(
        '/api/v1/auth/me'
      )
    );


    this.currentUser.set(user);
  }


  // =====================================================
  // REGISTER
  // =====================================================

  register(
    request: RegisterRequest
  ) {
    return this.http.post<RegisterResponse>(
      '/api/Auth/register',
      request
    );
  }


  // =====================================================
  // LOGOUT
  // =====================================================

  async logout(): Promise<void> {

    // Keep this only if your existing backend
    // provides this endpoint.
    await firstValueFrom(
      this.http.post(
        '/api/v1/auth/logout',
        {}
      )
    );

    this.currentUser.set(null);
  }
}