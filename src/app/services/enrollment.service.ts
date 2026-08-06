import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Enrollment } from '../models/enrollment.model';

@Injectable({
  providedIn: 'root',
})
export class EnrollmentService {
  private http = inject(HttpClient);

  private baseUrl = 'http://localhost:5000/api/v1';

  // =========================
  // CREATE ENROLLMENT
  // =========================
  create(
    courseId: number,
    request: { studentId: number },
  ): Observable<Enrollment> {
    return this.http.post<Enrollment>(
      `${this.baseUrl}/courses/${courseId}/enrollments`,
      request,
    );
  }

  // =========================
  // GET ENROLLMENTS BY COURSE
  // =========================
  getByCourse(courseId: number): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(
      `${this.baseUrl}/courses/${courseId}/enrollments`,
    );
  }

  // =========================
  // APPROVE ENROLLMENT
  // =========================
  approve(courseId: number, enrollmentId: string): Observable<Enrollment> {
    return this.http.post<Enrollment>(
      `${this.baseUrl}/courses/${courseId}/enrollments/${enrollmentId}/approve`,
      {},
    );
  }
}
