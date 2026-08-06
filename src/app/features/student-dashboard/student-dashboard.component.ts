import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Course } from '../../models/course.model';

import { CourseService } from '../../services/course.service';
import { CourseCardComponent } from '../../ui/course-card/course-card.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CourseCardComponent],
  templateUrl: './student-dashboard.component.html',
  styleUrl: './student-dashboard.component.scss',
})
export class StudentDashboardComponent {
  private api = inject(CourseService);

  studentName = signal('Liya Kebede');

  earnedCredits = signal(45);

graduationStatus = computed(() =>
    this.earnedCredits() >= 120 ? 'Eligible for Graduation' : 'In Progress',
  );

  initials = computed(() =>
    this.studentName()
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase(),
  );

  selectedCourse = signal<Course | null>(null);

  registerForClass() {
  this.earnedCredits.update(value => value + 3);
}

  coursesResource = rxResource({
    stream: () => this.api.getAll(),
  });

  handleEnroll(courseId: Course) {
    this.selectedCourse.set(courseId);

    console.log('Enrollment requested for course:', courseId);
  }
}
