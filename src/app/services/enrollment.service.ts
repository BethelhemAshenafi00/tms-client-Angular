import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Enrollment } from '../models/enrollment.model';

@Injectable({
  providedIn: 'root',
})
export class EnrollmentService {
  private http = inject(HttpClient);

  private baseUrl = '/api/v1';

  // CREATE
  create(
    courseId: number,
    request: { studentId: number; courseId?: number },
  ): Observable<Enrollment> {
    const payload = {
      studentId: request.studentId > 0 ? request.studentId : 1,
      courseId: courseId,
    };
    return this.http.post<Enrollment>(
      `${this.baseUrl}/courses/${courseId}/enrollments`,
      payload,
    );
  }

  // GET ENROLLMENTS FOR COURSE
  getByCourse(
    courseId: number,
    status?: 'Pending' | 'Approved' | 'Rejected',
  ): Observable<Enrollment[]> {
    let params = new HttpParams();

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<Enrollment[]>(
      `${this.baseUrl}/courses/${courseId}/enrollments`,
      { params },
    );
  }

  // APPROVE
  approveEnrollment(
    courseId: number,
    enrollmentId: number,
  ): Observable<Enrollment> {
    return this.http.post<Enrollment>(
      `${this.baseUrl}/courses/${courseId}/enrollments/${enrollmentId}/approve`,
      {},
    );
  }
}
