import {
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import { rxResource } from '@angular/core/rxjs-interop';

import { Course } from '../../models/course.model';
import { CourseService } from '../../services/course.service';
import { CourseCardComponent } from '../../ui/course-card/course-card.component';
import { EnrollmentStore } from '../../store/enrollment.store';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CourseCardComponent],
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.scss'],
})
export class StudentDashboardComponent {
  private api = inject(CourseService);

  // =========================
  // ENROLLMENT STORE
  // =========================
  readonly enrollmentStore = inject(EnrollmentStore);

  // =========================
  // STUDENT
  // =========================
  studentId = signal(1);

  studentName = signal('Liya Kebede');

  // =========================
  // ACADEMIC DATA
  // =========================
  earnedCredits = signal(45);

  graduationStatus = computed(() =>
    this.earnedCredits() >= 120
      ? 'Eligible for Graduation'
      : 'In Progress',
  );

  initials = computed(() =>
    this.studentName()
      .split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );

  // =========================
  // PENDING ENROLLMENTS
  // =========================
  pendingEnrollments = computed(() =>
    (
      this.enrollmentStore.entities() as Array<{
        studentId: number;
        status: string;
      }>
    ).filter(
      (enrollment) =>
        enrollment.studentId === this.studentId() &&
        enrollment.status === 'Pending',
    ),
  );

  pendingCount = computed(() =>
    this.enrollmentStore.entities().filter(
      (enrollment) => enrollment.status === 'Pending'
    ).length
  );

  // =========================
  // COURSE SELECTION
  // =========================
  selectedCourse = signal<Course | null>(null);

  registerForClass() {
    this.earnedCredits.update(
      (value) => value + 3,
    );
  }

  // =========================
  // COURSE CATALOG
  // =========================
  coursesResource = rxResource({
    stream: () => this.api.getAll(),
  });

  // =========================
  // ENROLL
  // =========================
  handleEnroll(course: Course) {
    this.selectedCourse.set(course);

    console.log(
      'Enrollment requested for course:',
      course,
    );
  }
}