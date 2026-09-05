// =====================================================
// ASSESSMENT MODEL
// Mirrors AssessmentResponseDto / AssessmentDetailDto
// from POST|GET /api/Assessment
// =====================================================

/**
 * List item — mirrors AssessmentResponseDto
 */
export interface Assessment {
  id: number;
  courseId: number;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
  createdAt: string;
}

/**
 * Detail view — mirrors AssessmentDetailDto
 * (returned by GET /api/Assessment/{id})
 */
export interface AssessmentDetail extends Assessment {
  courseName?: string;
  instructorName?: string;
}

/**
 * POST /api/Assessment — instructor creates an assessment
 * Mirrors CreateAssessmentRequest schema
 */
export interface CreateAssessmentRequest {
  courseId: number;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number;
}
