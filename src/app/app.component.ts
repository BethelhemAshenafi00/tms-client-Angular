import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnrollmentStore } from './store/enrollment.store';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`
})
export class AppComponent  implements OnInit {
    private store = inject(EnrollmentStore);
    ngOnInit() {
        this.store.loadEnrollments(undefined as any);
        this.store.listenForLiveUpdates();
    }
}