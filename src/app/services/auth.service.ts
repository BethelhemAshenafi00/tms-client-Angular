import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

// =====================================================
// USER MODEL
// =====================================================

export interface TmsUser {
  userId: number;
  email: string;
  displayName: string;
  role: string;
}

// =====================================================
// LOGIN REQUEST
// =====================================================

export interface LoginRequest {
  email: string;
  password: string;
}

// =====================================================
// AUTH RESPONSE
// =====================================================

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

// =====================================================
// REGISTER
// =====================================================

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

// =====================================================
// SESSION STORAGE KEYS
// =====================================================

const TOKEN_KEY = 'tms_access_token';
const USER_KEY  = 'tms_current_user';

// =====================================================
// AUTH SERVICE
// =====================================================

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  // ===================================================
  // JWT ACCESS TOKEN
  // Persisted to sessionStorage so page refreshes
  // don't wipe the session.
  // ===================================================

  private accessToken = signal<string | null>(
    sessionStorage.getItem(TOKEN_KEY),
  );

  // ===================================================
  // CURRENT USER
  // Rehydrated from sessionStorage on startup.
  // ===================================================

  currentUser = signal<TmsUser | null>(
    (() => {
      try {
        const raw = sessionStorage.getItem(USER_KEY);
        return raw ? (JSON.parse(raw) as TmsUser) : null;
      } catch {
        return null;
      }
    })(),
  );

  // ===================================================
  // GET ACCESS TOKEN
  // Used by JWT interceptor
  // ===================================================

  getAccessToken(): string | null {
    return this.accessToken();
  }

  // ===================================================
  // ROLE CHECK
  // ===================================================

  hasRole(role: string): boolean {
    const user = this.currentUser();

    if (!user) {
      return false;
    }

    // Admin has access to everything
    return user.role === role || user.role === 'Admin';
  }

  // ===================================================
  // LOGIN
  // ===================================================

  async login(credentials: LoginRequest): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<AuthResponse>('/api/auth/login', credentials),
    );

    // ===================================================
    // STORE JWT (memory + sessionStorage)
    // ===================================================

    this.accessToken.set(response.accessToken);
    sessionStorage.setItem(TOKEN_KEY, response.accessToken);

    // ===================================================
    // DECODE JWT
    // ===================================================

    const tokenParts = response.accessToken.split('.');

    if (tokenParts.length !== 3) {
      throw new Error('Invalid JWT token received from server.');
    }

    const payload = JSON.parse(
      atob(tokenParts[1].replace(/-/g, '+').replace(/_/g, '/')),
    );

    console.log('JWT payload:', payload);

    // ===================================================
    // GET ROLE
    // JWT may return a single string or an array of roles
    // (e.g. ["Student", "Admin"]). Pick "Admin" if present,
    // otherwise use the first value, falling back to "Student".
    // ===================================================

    const rawRole =
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      payload.role ||
      'Student';

    const role: string = Array.isArray(rawRole)
      ? (rawRole.includes('Admin') ? 'Admin' : rawRole[0] ?? 'Student')
      : rawRole;

    // ===================================================
    // GET EMAIL
    // ===================================================

    const email =
      payload[
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'
      ] ||
      payload.email ||
      '';

    // ===================================================
    // GET DISPLAY NAME
    // ===================================================

    const displayName =
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
      payload.name ||
      `${payload.FirstName || ''} ${payload.LastName || ''}`.trim() ||
      email ||
      'User';

    // ===================================================
    // GET USER ID
    // ===================================================

    const rawId =
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
      payload.sub ||
      payload.nameid ||
      payload.id ||
      payload.Id ||
      payload.UserId ||
      payload.userId ||
      payload.StudentId ||
      payload.studentId;

    const parsedId = Number(rawId);
    const userId = (!isNaN(parsedId) && parsedId > 0) ? parsedId : 1;

    // ===================================================
    // STORE CURRENT USER (memory + sessionStorage)
    // ===================================================

    const user: TmsUser = { userId, email, displayName, role };
    this.currentUser.set(user);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));

    console.log('Logged in user:', this.currentUser());
  }

  // ===================================================
  // REGISTER
  // ===================================================

  register(request: RegisterRequest) {
    return this.http.post<RegisterResponse>('/api/Auth/register', request);
  }

  // ===================================================
  // AUTHENTICATION CHECK
  // ===================================================

  isAuthenticated(): boolean {
    return this.accessToken() !== null;
  }
  // ===================================================
  // LOGOUT
  // ===================================================

  async logout(): Promise<void> {
    // Clear memory and sessionStorage
    this.accessToken.set(null);
    this.currentUser.set(null);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }
}
