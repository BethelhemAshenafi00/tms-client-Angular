import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { CourseStore } from '../../store/course.store';
import { EnrollmentStore } from '../../store/enrollment.store';
import { AuthService } from '../../services/auth.service';

export type AdminTab = 'overview' | 'users' | 'courses' | 'enrollments';

@Component({
  selector: 'app-admin-dashboard',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
})
export class AdminDashboardComponent implements OnInit {
  readonly courseStore = inject(CourseStore);
  readonly enrollmentStore = inject(EnrollmentStore);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Active navigation tab
  activeTab = signal<AdminTab>('overview');

  // Logged-in admin user info
  adminName = computed(() => {
    const user = this.authService.currentUser();
    return user?.displayName || user?.email || 'Administrator';
  });

  initials = computed(() => {
    const name = this.adminName();
    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  });

  // Admin User Registration Form (For creating Instructors, Students, or Admins)
  isSubmittingUser = signal(false);
  userSubmitStatus = signal<{ message: string; isError: boolean } | null>(null);

  userForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['Password123!', [Validators.required, Validators.minLength(12)]],
    role: ['Instructor', [Validators.required]],
  });

  // Course Creation & Instructor Assignment Form
  isSubmittingCourse = signal(false);
  courseSubmitStatus = signal<{ message: string; isError: boolean } | null>(null);

  courseForm = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.minLength(3)]],
    title: ['', [Validators.required, Validators.minLength(3)]],
    maxCapacity: [30, [Validators.required, Validators.min(1)]],
    instructorName: ['Dr. Sarah Jenkins', [Validators.required]],
  });

  // Inline Instructor Assignment State
  editingCourseId = signal<number | null>(null);
  assignInstructorInput = signal<string>('');

  // Sample managed user directory (seed + dynamically registered)
  registeredUsers = signal<
    { id: number; name: string; email: string; role: 'Instructor' | 'Student' | 'Admin'; registeredAt: string }[]
  >([
    { id: 1, name: 'Dr. Sarah Jenkins', email: 'sarah.jenkins@tms.edu', role: 'Instructor', registeredAt: '2026-08-01' },
    { id: 2, name: 'Prof. Michael Vance', email: 'm.vance@tms.edu', role: 'Instructor', registeredAt: '2026-08-05' },
    { id: 3, name: 'Elena Rostova', email: 'elena.r@tms.edu', role: 'Instructor', registeredAt: '2026-08-10' },
    { id: 4, name: 'Alex Johnson', email: 'alex.j@student.tms.edu', role: 'Student', registeredAt: '2026-08-15' },
    { id: 5, name: 'System Administrator', email: 'admin@tms.edu', role: 'Admin', registeredAt: '2026-07-01' },
  ]);

  // Computed metrics
  totalCoursesCount = computed(() => this.courseStore.entities().length);
  totalEnrollmentsCount = computed(() => this.enrollmentStore.entities().length);
  pendingEnrollmentsCount = computed(() => this.enrollmentStore.pendingCount());

  instructorsList = computed(() =>
    this.registeredUsers().filter((u) => u.role === 'Instructor')
  );

  studentsList = computed(() =>
    this.registeredUsers().filter((u) => u.role === 'Student')
  );

  allEnrollmentsSorted = computed(() =>
    this.enrollmentStore
      .entities()
      .slice()
      .sort((a, b) => b.id - a.id)
  );

  ngOnInit(): void {
    this.courseStore.loadCourses();
    this.enrollmentStore.loadEnrollments(of(1));
  }

  setTab(tab: AdminTab): void {
    this.activeTab.set(tab);
  }

  // Register a new User / Instructor by Admin
  registerUserByAdmin(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const val = this.userForm.getRawValue();
    this.isSubmittingUser.set(true);
    this.userSubmitStatus.set(null);

    this.authService
      .register({
        firstName: val.firstName,
        lastName: val.lastName,
        email: val.email,
        password: val.password,
        role: val.role,
      })
      .subscribe({
        next: (res) => {
          this.isSubmittingUser.set(false);
          const fullName = `${val.firstName} ${val.lastName}`.trim();

          // Add to local registered users list
          this.registeredUsers.update((list) => [
            {
              id: list.length + 1,
              name: fullName,
              email: val.email,
              role: val.role as 'Instructor' | 'Student' | 'Admin',
              registeredAt: new Date().toISOString().split('T')[0],
            },
            ...list,
          ]);

          this.userSubmitStatus.set({
            message: `✓ Successfully registered ${val.role}: ${fullName} (${val.email})`,
            isError: false,
          });

          this.userForm.reset({
            firstName: '',
            lastName: '',
            email: '',
            password: 'Password123!',
            role: 'Instructor',
          });
        },
        error: (err) => {
          this.isSubmittingUser.set(false);
          this.userSubmitStatus.set({
            message: `❌ Failed to register ${val.role}: ${err?.error?.message || err?.message || 'Server validation error'}`,
            isError: true,
          });
        },
      });
  }

  // Create a Course and Assign Instructor
  createCourseByAdmin(): void {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    const val = this.courseForm.getRawValue();
    this.isSubmittingCourse.set(true);
    this.courseSubmitStatus.set(null);

    this.courseStore.createCourse(
      {
        code: val.code.toUpperCase(),
        title: val.title,
        maxCapacity: Number(val.maxCapacity),
        instructorName: val.instructorName,
      },
      (err) => {
        this.isSubmittingCourse.set(false);
        if (err) {
          this.courseSubmitStatus.set({
            message: `❌ Failed to create course: ${err?.error?.detail || err?.message || 'Database error'}`,
            isError: true,
          });
        } else {
          this.courseSubmitStatus.set({
            message: `✓ Course ${val.code.toUpperCase()} created successfully with assigned instructor ${val.instructorName}!`,
            isError: false,
          });
          this.courseForm.reset({
            code: '',
            title: '',
            maxCapacity: 30,
            instructorName: 'Dr. Sarah Jenkins',
          });
        }
      }
    );
  }

  // Quick Instructor Assignment to existing course
  startAssignInstructor(courseId: number, currentInstructor?: string): void {
    this.editingCourseId.set(courseId);
    this.assignInstructorInput.set(currentInstructor || 'Dr. Sarah Jenkins');
  }

  saveInstructorAssignment(courseId: number, instructorName: string): void {
    if (!instructorName.trim()) return;

    this.courseStore.assignInstructor(courseId, instructorName.trim(), (err) => {
      if (!err) {
        this.editingCourseId.set(null);
      }
    });
  }

  cancelAssignInstructor(): void {
    this.editingCourseId.set(null);
  }

  deleteCourse(courseId: number): void {
    if (confirm('Are you sure you want to delete this course from the database?')) {
      this.courseStore.deleteCourse(courseId);
    }
  }

  approveEnrollment(courseId: number, enrollmentId: number): void {
    this.enrollmentStore.approveEnrollment({ courseId, enrollmentId });
  }

  async logout(): Promise<void> {
    try {
      await this.authService.logout();
    } finally {
      await this.router.navigate(['/login']);
    }
  }
}
