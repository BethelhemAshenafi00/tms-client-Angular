import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-100">
      <div class="bg-white p-10 rounded-xl shadow-md text-center">
        <h1 class="text-4xl font-bold text-red-600 mb-4">403</h1>

        <h2 class="text-2xl font-semibold mb-2">Access Denied</h2>

        <p class="text-gray-600 mb-6">
          You don't have permission to access this page.
        </p>

        <a
          routerLink="/login"
          class="px-6 py-3 bg-blue-600 text-white rounded-lg"
        >
          Go to Login
        </a>
      </div>
    </div>
  `,
})
export class UnauthorizedComponent {}
