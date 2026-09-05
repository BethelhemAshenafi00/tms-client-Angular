import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { EnrollmentStore } from '../../store/enrollment.store';
import { CourseStore } from '../../store/course.store';
import { AssessmentStore } from '../../store/assessment.store';
import { AuthService } from '../../services/auth.service';
import { GradeService } from '../../services/grade.service';
import { AnalyticsChart } from '../../ui/analytics-chart/analytics-chart';

export type InstructorTab = 'overview' | 'students' | 'grades' | 'analytics' | 'assessments';

@Component({
  selector: 'tms-instructor-dashboard',
  imports: [ReactiveFormsModule, AnalyticsChart],
  templateUrl: './instructor-dashboard.html',
  styleUrls: ['./instructor-dashboard.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstructorDashboard implements OnInit {
  readonly store = inject(EnrollmentStore);
  readonly courseStore = inject(CourseStore);
  readonly assessmentStore = inject(AssessmentStore);
  private readonly authService = inject(AuthService);
  private readonly gradeService = inject(GradeService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  // Active view tab
  readonly activeTab = signal<InstructorTab>('overview');

  // Currently selected course ID
  readonly selectedCourseId = signal(1);

  // Selected course object
  readonly selectedCourse = computed(() =>
    this.courseStore.entities().find(c => c.id === this.selectedCourseId())
  );

  constructor() {
    // Keep selectedCourseId synchronized with available courses from database
    effect(() => {
      const courses = this.courseStore.entities();
      if (courses.length > 0) {
        const exists = courses.some(c => c.id === this.selectedCourseId());
        if (!exists) {
          this.selectCourse(courses[0].id);
        }
      }
    });
  }

  // Grade submission state
  readonly isSubmittingGrade = signal(false);
  readonly gradeSubmissionMessage = signal<string | null>(null);

  // Grade form
  readonly gradeForm = this.fb.nonNullable.group({
    studentId: [0, [Validators.required, Validators.min(1)]],
    courseId: [this.selectedCourseId(), [Validators.required, Validators.min(1)]],
    score: [0, [Validators.required, Validators.min(0), Validators.max(100)]]
  });

  // Logged-in instructor details
  readonly instructorName = computed(() => {
    const user = this.authService.currentUser();
    return user?.displayName || user?.email || 'Instructor';
  });

  readonly initials = computed(() => {
    const name = this.instructorName();
    return name
      .split(' ')
      .filter(Boolean)
      .map(part => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  });

  // Computed enrollment categories
  readonly pendingEnrollments = computed(() =>
    this.store.entities().filter(e => e.status === 'Pending')
  );

  readonly approvedEnrollments = computed(() =>
    this.store.entities().filter(e => e.status === 'Approved')
  );

  readonly rejectedEnrollments = computed(() =>
    this.store.entities().filter(e => e.status === 'Rejected')
  );

  readonly pendingCount = computed(() => this.pendingEnrollments().length);
  readonly approvedCount = computed(() => this.approvedEnrollments().length);
  readonly totalCount = computed(() => this.store.entities().length);

  // Assessment creation state
  readonly isSubmittingAssessment = signal(false);
  readonly assessmentSubmitStatus = signal<{ message: string; isError: boolean } | null>(null);

  readonly assessmentForm = this.fb.nonNullable.group({
    title:           ['', [Validators.required, Validators.minLength(3)]],
    description:     ['', [Validators.required, Validators.minLength(5)]],
    durationMinutes: [30, [Validators.required, Validators.min(1), Validators.max(300)]],
    passingScore:    [60, [Validators.required, Validators.min(0), Validators.max(100)]],
  });

  ngOnInit(): void {
    this.courseStore.loadCourses();
  }

  setTab(tab: InstructorTab): void {
    this.activeTab.set(tab);

    if (tab === 'students') {
      this.store.loadEnrollments(this.selectedCourseId());
    }

    if (tab === 'assessments') {
      this.assessmentStore.loadAll();
    }
  }

  selectCourse(courseId: number): void {
    if (!Number.isInteger(courseId) || courseId < 1) {
      return;
    }

    this.selectedCourseId.set(courseId);
    this.gradeForm.patchValue({ courseId, studentId: 0 });
    this.gradeSubmissionMessage.set(null);
    this.store.loadEnrollments(courseId);
  }

  selectCourseFromEvent(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLSelectElement) {
      this.selectCourse(Number(target.value));
    }
  }

  approveStudent(enrollmentId: number): void {
    this.store.approveEnrollment({
      courseId: this.selectedCourseId(),
      enrollmentId
    });
  }

  submitGrade(): void {
    if (this.gradeForm.invalid) {
      this.gradeForm.markAllAsTouched();
      return;
    }

    const val = this.gradeForm.getRawValue();
    this.isSubmittingGrade.set(true);
    this.gradeSubmissionMessage.set('Submitting grade to backend server...');

    this.gradeService.postGrade({
      studentId: Number(val.studentId),
      courseId: Number(val.courseId),
      score: Number(val.score)
    }).subscribe({
      next: (res) => {
        this.isSubmittingGrade.set(false);
        this.gradeSubmissionMessage.set(`✓ Grade successfully saved in database! Record ID: ${res.id}`);
      },
      error: (err) => {
        this.isSubmittingGrade.set(false);
        this.gradeSubmissionMessage.set(`❌ Failed to submit grade: ${err?.message || 'Server error'}`);
      }
    });
  }

  createAssessment(): void {
    if (this.assessmentForm.invalid) {
      this.assessmentForm.markAllAsTouched();
      return;
    }

    const val = this.assessmentForm.getRawValue();
    this.isSubmittingAssessment.set(true);
    this.assessmentSubmitStatus.set(null);

    this.assessmentStore.create(
      {
        courseId:        this.selectedCourseId(),
        title:           val.title,
        description:     val.description,
        durationMinutes: Number(val.durationMinutes),
        passingScore:    Number(val.passingScore),
      },
      (err) => {
        this.isSubmittingAssessment.set(false);
        if (err) {
          this.assessmentSubmitStatus.set({
            message: `❌ Failed to create assessment: ${(err as any)?.error?.detail ?? (err as any)?.message ?? 'Server error'}`,
            isError: true,
          });
        } else {
          this.assessmentSubmitStatus.set({
            message: `✓ Assessment "${val.title}" created successfully for Course #${this.selectedCourseId()}.`,
            isError: false,
          });
          this.assessmentForm.reset({
            title: '',
            description: '',
            durationMinutes: 30,
            passingScore: 60,
          });
        }
      },
    );
  }

  deleteAssessment(_id: number): void {
    // DELETE /api/Assessment/{id} is not available in the current API version.
    alert('Deleting assessments is not supported by the current API.');
  }

  async logout(): Promise<void> {
    try {
      await this.authService.logout();
    } finally {
      await this.router.navigate(['/login']);
    }
  }
}
