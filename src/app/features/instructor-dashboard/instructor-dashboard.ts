import { Component, inject, OnInit } from '@angular/core';

import { EnrollmentStore } from '../../store/enrollment.store';
import { AnalyticsChart } from '../../ui/analytics-chart/analytics-chart';
import { of } from 'rxjs';
@Component({
  selector: 'tms-instructor-dashboard',
  standalone: true,
  imports: [AnalyticsChart],
  templateUrl: './instructor-dashboard.html',
  styleUrls: ['./instructor-dashboard.scss'],
})
export class InstructorDashboard implements OnInit {
  store = inject(EnrollmentStore);

  courseId = 14;

  ngOnInit() {
    this.store.loadEnrollments(of(this.courseId));
  }
}