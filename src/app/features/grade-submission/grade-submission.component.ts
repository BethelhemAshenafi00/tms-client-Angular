import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { exhaustMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { GradeService, GradePayload } from '../../services/grade.service';

@Component({
  selector: 'app-grade-submission',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,

    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatButtonModule
  ],
  templateUrl: './grade-submission.component.html',
  styleUrl: './grade-submission.component.scss'
})
export class GradeSubmissionComponent {

  private fb = inject(FormBuilder);
  private api = inject(GradeService);

  gradeForm = this.fb.group({
    studentId: [101, [
      Validators.required,
      Validators.min(1)
    ]],

    courseId: [302, [
      Validators.required,
      Validators.min(1)
    ]],

    score: [88, [
      Validators.required,
      Validators.min(0),
      Validators.max(100)
    ]]
  });

  isSubmitting = false;
  submissionStatus = '';

  private submitClick$ = new Subject<GradePayload>();

  constructor() {
    this.submitClick$
      .pipe(
        exhaustMap(payload => {
          this.isSubmitting = true;
          this.submissionStatus = 'Submitting grade to server...';

          return this.api.postGrade(payload);
        }),

        takeUntilDestroyed()
      )
      .subscribe({
        next: result => {
          this.isSubmitting = false;

          this.submissionStatus =
            `Grade saved successfully! Record ID: ${result.id}`;
        },

        error: err => {
          this.isSubmitting = false;

          this.submissionStatus =
            `Submission failed: ${err?.message || 'Server error'}`;
        }
      });
  }

  onSubmit(): void {
    if (this.gradeForm.invalid) {
      this.gradeForm.markAllAsTouched();
      return;
    }

    const value = this.gradeForm.getRawValue();

    this.submitClick$.next({
      studentId: Number(value.studentId),
      courseId: Number(value.courseId),
      score: Number(value.score)
    });
  }
}
