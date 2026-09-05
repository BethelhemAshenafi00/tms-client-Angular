import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Course, CreateCourseRequest, PagedResponse } from '../models/course.model';

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  private readonly http = inject(HttpClient);

  // =====================================================
  // All course routes live under /api/v1/courses
  // =====================================================
  private readonly base = '/api/v1/courses';

  // =====================================================
  // LIST COURSES
  // GET /api/v1/courses?page=1&pageSize=50
  // =====================================================
  getAll(): Observable<Course[]> {
    return this.http
      .get<PagedResponse<Course>>(this.base, {
        params: { page: '1', pageSize: '50' },
      })
      .pipe(map((r) => r.items));
  }

  // =====================================================
  // CREATE COURSE
  // POST /api/v1/courses
  // Body: CreateCourseRequest
  // =====================================================
  create(course: CreateCourseRequest): Observable<Course> {
    return this.http.post<Course>(this.base, course);
  }

  // =====================================================
  // UPDATE COURSE
  // PUT /api/v1/courses/{id}
  // =====================================================
  update(id: number, course: Partial<Course>): Observable<Course> {
    return this.http.put<Course>(`${this.base}/${id}`, course);
  }

  // =====================================================
  // DELETE COURSE
  // DELETE /api/v1/courses/{id}
  // =====================================================
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  // =====================================================
  // ASSIGN INSTRUCTOR
  // PUT /api/v1/courses/{id}/instructor
  // Body: AssignInstructorRequest { instructorName: string }
  // =====================================================
  assignInstructor(id: number, instructorName: string): Observable<Course> {
    return this.http.put<Course>(`${this.base}/${id}/instructor`, {
      instructorName,
    });
  }
}
