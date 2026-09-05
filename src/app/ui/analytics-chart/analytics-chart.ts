import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Enrollment } from '../../models/enrollment.model';

@Component({
  selector: 'tms-analytics-chart',
  templateUrl: './analytics-chart.html',
  styleUrl: './analytics-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsChart {
  data = input.required<Enrollment[]>();

  approvedHeight = computed(() => {
    const count = this.data().filter(
      enrollment => enrollment.status === 'Approved'
    ).length;

    return Math.max(20, count * 3);
  });

  pendingHeight = computed(() => {
    const count = this.data().filter(
      enrollment => enrollment.status === 'Pending'
    ).length;

    return Math.max(20, count * 3);
  });

  rejectedHeight = computed(() => {
    const count = this.data().filter(
      enrollment => enrollment.status === 'Rejected'
    ).length;

    return Math.max(20, count * 3);
  });
}
