import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,

  imports: [
    ReactiveFormsModule
  ],

  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isSubmitting = false;

  successMessage = '';

  errorMessages: string[] = [];


  registerForm = this.fb.nonNullable.group({

    firstName: [
      '',
      [
        Validators.required,
        Validators.minLength(2)
      ]
    ],

    lastName: [
      '',
      [
        Validators.required,
        Validators.minLength(2)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(12),
        Validators.pattern(
          /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/
        )
      ]
    ],

    role: [
      'Student',
      Validators.required
    ]

  });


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


  onSubmit(): void {

    this.successMessage = '';

    this.errorMessages = [];


    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;
    }


    this.isSubmitting = true;


    this.authService
      .register(this.registerForm.getRawValue())
      .subscribe({

        next: (response) => {

          this.isSubmitting = false;

          this.successMessage =
            response.message ||
            'Registration successful.';

          this.registerForm.reset({
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            role: 'Student'
          });

        },


        error: (error) => {

          this.isSubmitting = false;


          // ASP.NET Identity validation errors
          if (error.error?.errors) {

            this.errorMessages =
              error.error.errors;

          }

          // ProblemDetails
          else if (error.error?.detail) {

            this.errorMessages = [
              error.error.detail
            ];

          }

          else {

            this.errorMessages = [
              'Registration failed. Please try again.'
            ];

          }

        }

      });
  }
}