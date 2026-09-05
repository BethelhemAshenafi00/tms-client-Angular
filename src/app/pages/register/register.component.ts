import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,

  imports: [ReactiveFormsModule, RouterLink],

  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isSubmitting = false;

  successMessage = '';

  errorMessages: string[] = [];

  // =====================================================
  // REGISTRATION FORM
  // =====================================================

  registerForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],

    lastName: ['', [Validators.required, Validators.minLength(2)]],

    email: ['', [Validators.required, Validators.email]],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(12),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/),
      ],
    ],

    // Student is the default role
    role: ['Student', Validators.required],
  });

  // =====================================================
  // FORM CONTROLS
  // =====================================================

  get firstName() {
    return this.registerForm.controls.firstName;
  }

  get lastName() {
    return this.registerForm.controls.lastName;
  }

  get email() {
    return this.registerForm.controls.email;
  }

  get password() {
    return this.registerForm.controls.password;
  }

  get role() {
    return this.registerForm.controls.role;
  }

  // =====================================================
  // REGISTER
  // =====================================================

  onSubmit(): void {
    this.successMessage = '';
    this.errorMessages = [];

    // Validate form
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();

      return;
    }

    this.isSubmitting = true;

    const request = this.registerForm.getRawValue();

    console.log('Registering user:', {
      firstName: request.firstName,
      lastName: request.lastName,
      email: request.email,
      role: request.role,
    });

    this.authService.register(request).subscribe({
      // =================================================
      // SUCCESS
      // =================================================

      next: (response) => {
        this.isSubmitting = false;

        this.successMessage = response.message || 'Registration successful.';

        // Clear form
        this.registerForm.reset({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          role: 'Student',
        });

        // Go to login after short delay
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      // =================================================
      // ERROR
      // =================================================

      error: (error) => {
        this.isSubmitting = false;

        console.error('Registration failed:', error);

        // ASP.NET Identity errors
        if (error.error?.errors) {
          if (Array.isArray(error.error.errors)) {
            this.errorMessages = error.error.errors;
          } else {
            this.errorMessages = Object.values(error.error.errors)
              .flat()
              .map((message) => String(message));
          }
        }

        // ProblemDetails
        else if (error.error?.detail) {
          this.errorMessages = [error.error.detail];
        }

        // Normal message
        else if (error.error?.message) {
          this.errorMessages = [error.error.message];
        }

        // Unknown error
        else {
          this.errorMessages = ['Registration failed. Please try again.'];
        }
      },
    });
  }
}
