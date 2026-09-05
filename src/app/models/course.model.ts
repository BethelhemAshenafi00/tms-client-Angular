/**
 * List row from the TMS API — mirrors CourseResponseDto
 * on GET /api/courses.
 */
export interface Course {
  id: number;
  code: string;
  title: string;
  maxCapacity: number;
  enrollmentCount: number;
  status?: string;
  instructorId?: number;
  instructorName?: string;
}

export interface CreateCourseRequest {
  code: string;
  title: string;
  maxCapacity: number;
  instructorName?: string;
  instructorId?: number;
}

/**
 * Envelope for GET /api/courses.
 */
export interface PagedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

/**
 * One link from CourseDetailDto.Links.
 */
export interface CourseLink {
  href: string;
  rel: string;
  method: string;
}

/**
 * Detail payload.
 */
export interface CourseDetail extends Course {
  links: readonly CourseLink[];
}