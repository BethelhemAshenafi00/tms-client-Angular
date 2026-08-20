import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  AuthService,
  LoginRequest,
} from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';

  isLoading = signal(false);
  errorMessage = signal('');

  async login(): Promise<void> {
    this.errorMessage.set('');

    if (!this.username || !this.password) {
      this.errorMessage.set(
        'Please enter your username and password.'
      );
      return;
    }

    this.isLoading.set(true);

    const credentials: LoginRequest = {
      username: this.username,
      password: this.password,
    };

    try {
      await this.authService.login(credentials);

      // Login successful
      this.router.navigate(['/dashboard']);
    } catch (error: any) {
      console.error('Login failed:', error);

      this.errorMessage.set(
        error?.error?.detail ??
        'Invalid username or password.'
      );
    } finally {
      this.isLoading.set(false);
    }
  }
}