import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';

import { EnrollmentService } from '../../services/enrollment.service';

@Component({
  selector: 'app-enrollment-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './enrollment-form.html',
  styleUrl: './enrollment-form.scss',
})
export class EnrollmentFormComponent {
  private fb = inject(FormBuilder);
  private enrollmentService = inject(EnrollmentService);

  submitted = signal(false);
  isSubmitting = signal(false);
  error = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    studentId: [
      '',
      [Validators.required, Validators.pattern('^STU-[0-9]{4}$')],
    ],

    courseId: ['', Validators.required],

    term: ['Fall 2026', Validators.required],

    notes: [''],

    backupCourses: this.fb.array<FormControl<string>>([]),
  });

  get backups() {
    return this.form.controls.backupCourses;
  }

  addBackup() {
    this.backups.push(
      this.fb.control('', {
        nonNullable: true,
        validators: Validators.required,
      }),
    );
  }

  removeBackup(index: number) {
    this.backups.removeAt(index);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.error.set(null);

    const formValue = this.form.getRawValue();

    // STU-1234 -> 1234
    const studentId = Number(formValue.studentId.replace('STU-', ''));

    const courseId = Number(formValue.courseId);

    if (!studentId || !courseId) {
      this.error.set('Student ID and Course ID must be valid numbers.');

      this.isSubmitting.set(false);
      return;
    }

    // Your backend EnrollStudentRequest currently expects StudentId
    const request = {
      studentId: studentId,
    };

    console.log('Sending enrollment:', {
      courseId,
      request,
    });

    this.enrollmentService.create(courseId, request).subscribe({
      next: (response) => {
        console.log('Enrollment created successfully:', response);

        this.submitted.set(true);
        this.isSubmitting.set(false);
      },

      error: (err) => {
        console.error('Enrollment failed:', err);

        this.error.set(
          err?.error?.detail ??
            err?.error?.title ??
            'Failed to submit enrollment.',
        );

        this.isSubmitting.set(false);
      },
    });
  }
}
