import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Assessment,
  AssessmentDetail,
  CreateAssessmentRequest,
} from '../models/assessment.model';

@Injectable({
  providedIn: 'root',
})
export class AssessmentService {
  private readonly http = inject(HttpClient);

  // =====================================================
  // Base path matches the real Swagger routes:
  //   GET  /api/Assessment
  //   GET  /api/Assessment/{id}
  //   POST /api/Assessment
  // =====================================================
  private readonly base = '/api/Assessment';

  // =====================================================
  // LIST ALL ASSESSMENTS
  // GET /api/Assessment
  // =====================================================
  getAll(): Observable<Assessment[]> {
    return this.http.get<Assessment[]>(this.base);
  }

  // =====================================================
  // GET SINGLE ASSESSMENT
  // GET /api/Assessment/{id}
  // =====================================================
  getById(id: number): Observable<AssessmentDetail> {
    return this.http.get<AssessmentDetail>(`${this.base}/${id}`);
  }

  // =====================================================
  // CREATE ASSESSMENT (instructor only)
  // POST /api/Assessment
  // =====================================================
  create(payload: CreateAssessmentRequest): Observable<Assessment> {
    return this.http.post<Assessment>(this.base, payload);
  }
}
