import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService, LoginRequest } from '../../services/auth.service';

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

  email = '';
  password = '';

  isLoading = signal(false);
  errorMessage = signal('');

  async login(): Promise<void> {
    this.errorMessage.set('');

    // Validate fields
    if (!this.email || !this.password) {
      this.errorMessage.set('Please enter your email and password.');
      return;
    }

    this.isLoading.set(true);

    const credentials: LoginRequest = {
      email: this.email,
      password: this.password,
    };

    try {
      // Authenticate with backend
      await this.authService.login(credentials);

      // Get logged-in user
      const user = this.authService.currentUser();

      if (!user) {
        this.errorMessage.set(
          'Login succeeded, but user information could not be loaded.',
        );
        return;
      }

      console.log('Logged in user:', user);

      // ==========================================
      // ROLE-BASED REDIRECTION
      // ==========================================

      switch (user.role) {
        case 'Admin':
          await this.router.navigate(['/admin']);
          break;
        case 'Instructor':
          await this.router.navigate(['/instructor-dashboard']);
          break;

        case 'Student':
          await this.router.navigate(['/dashboard']);
          break;

        default:
          this.errorMessage.set('Your account does not have a valid role.');

          await this.router.navigate(['/unauthorized']);
          break;
      }
    } catch (error: any) {
      console.error('Login failed:', error);

      this.errorMessage.set(
        error?.error?.detail ??
          error?.error?.message ??
          'Invalid email or password.',
      );
    } finally {
      this.isLoading.set(false);
    }
  }

  // ==========================================
  // REGISTER
  // ==========================================

  goToRegister(): void {
    this.router.navigate(['/register']);
  }
}
