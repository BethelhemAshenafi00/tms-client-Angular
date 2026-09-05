import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { Course } from '../../models/course.model';
import { CourseService } from '../../services/course.service';
import { CourseCardComponent } from '../../ui/course-card/course-card.component';
import { EnrollmentStore } from '../../store/enrollment.store';
import { AssessmentStore } from '../../store/assessment.store';
import { AuthService } from '../../services/auth.service';
import { EnrollmentService } from '../../services/enrollment.service';

@Component({
  selector: 'app-student-dashboard',
  imports: [CourseCardComponent, RouterLink, RouterLinkActive],
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentDashboardComponent {

  // =========================
  // SERVICES
  // =========================

  private readonly api = inject(CourseService);
  private readonly authService = inject(AuthService);
  private readonly enrollmentService = inject(EnrollmentService);
  private readonly router = inject(Router);

  // =========================
  // STORES
  // =========================

  readonly enrollmentStore = inject(EnrollmentStore);
  readonly assessmentStore = inject(AssessmentStore);

  // =========================
  // LOGGED-IN STUDENT
  // =========================

  readonly studentId = computed(() => this.authService.currentUser()?.userId ?? 1);

  readonly studentName = computed(() => {
    const user = this.authService.currentUser();
    return user?.displayName || user?.email || 'Student';
  });

  readonly initials = computed(() =>
    this.studentName()
      .split(' ')
      .filter(Boolean)
      .map(p => p.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );

  // =========================
  // ACADEMIC DATA
  // =========================

  readonly earnedCredits = signal(45);

  readonly graduationStatus = computed(() =>
    this.earnedCredits() >= 120 ? 'Eligible for Graduation' : 'In Progress',
  );

  // =========================
  // PENDING ENROLLMENTS
  // =========================

  readonly pendingEnrollments = computed(() =>
    this.enrollmentStore
      .entities()
      .filter(e => e.studentId === this.studentId() && e.status === 'Pending'),
  );

  readonly pendingCount = computed(() => this.pendingEnrollments().length);

  // =========================
  // COURSE ENROLLMENT
  // =========================

  readonly selectedCourse = signal<Course | null>(null);
  readonly isEnrolling = signal(false);
  readonly enrollmentMessage = signal<string | null>(null);
  readonly enrollmentMessageType = signal<'success' | 'error' | null>(null);

  // =========================
  // PANEL VISIBILITY
  // =========================

  readonly showCourseCatalog = signal(false);
  readonly showAssessmentsPanel = signal(false);

  // =========================
  // COURSE CATALOG
  // =========================

  readonly coursesResource = rxResource({
    stream: () => this.api.getAll(),
  });

  showCourses(): void {
    this.showCourseCatalog.set(true);
    this.showAssessmentsPanel.set(false);
    setTimeout(() =>
      document.getElementById('course-catalog')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  }

  hideCourses(): void {
    this.showCourseCatalog.set(false);
    this.showAssessmentsPanel.set(false);
    this.selectedCourse.set(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  handleEnroll(course: Course): void {
    this.selectedCourse.set(course);
    this.enrollmentMessage.set(null);
    this.enrollmentMessageType.set(null);
    this.isEnrolling.set(true);

    this.enrollmentService.create(course.id, { studentId: this.studentId() }).subscribe({
      next: () => {
        this.isEnrolling.set(false);
        this.enrollmentMessage.set(
          `Your enrollment request for ${course.code} was submitted and is pending instructor approval.`,
        );
        this.enrollmentMessageType.set('success');
        this.enrollmentStore.loadEnrollments(course.id);
      },
      error: (error: unknown) => {
        this.isEnrolling.set(false);
        this.enrollmentMessage.set(
          `Unable to submit your enrollment request. ${this.getErrorMessage(error)}`,
        );
        this.enrollmentMessageType.set('error');
      },
    });
  }

  private getErrorMessage(error: unknown): string {
    const e = error as any;
    return e?.error?.detail ?? e?.error?.title ?? e?.message ?? 'Please try again.';
  }

  // =========================
  // REGISTER FOR CLASS
  // =========================

  registerForClass(): void {
    this.earnedCredits.update(v => v + 3);
  }

  // =========================
  // ASSESSMENTS
  // GET /api/Assessment — loads all, student views list
  // =========================

  showAssessments(): void {
    this.showAssessmentsPanel.set(true);
    this.showCourseCatalog.set(false);
    // Load all assessments from the API when panel opens
    this.assessmentStore.loadAll();
    setTimeout(() =>
      document.getElementById('assessments-panel')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  }

  hideAssessments(): void {
    this.showAssessmentsPanel.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================
  // LOGOUT
  // =========================

  async logout(): Promise<void> {
    try {
      await this.authService.logout();
    } finally {
      await this.router.navigate(['/login']);
    }
  }
}
