import { Routes } from '@angular/router';
import { roleGuard } from './guards/role.guard';
import { AdminCourseList } from './components/admin-course-list/admin-course-list';

export const routes: Routes = [

  // =====================================================
  // LOGIN
  // =====================================================
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component')
        .then(m => m.LoginComponent),
  },

  // =====================================================
  // REGISTER
  // =====================================================
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register/register.component')
        .then(m => m.RegisterComponent),
  },

  // =====================================================
  // STUDENT DASHBOARD
  // =====================================================
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/student-dashboard/student-dashboard.component')
        .then(m => m.StudentDashboardComponent),

    canActivate: [roleGuard('Student')],
  },

  // =====================================================
  // INSTRUCTOR DASHBOARD
  // =====================================================
  {
    path: 'instructor-dashboard',
    loadComponent: () =>
      import('./features/instructor-dashboard/instructor-dashboard')
        .then(m => m.InstructorDashboard),

    canActivate: [roleGuard('Instructor')],
  },

  // ===========================================================
  // ADMIN DASHBOARD
  // ===========================================================
  {
  path: 'admin',
  loadComponent: () =>
    import('./features/admin-dashboard/admin-dashboard.component')
      .then(m => m.AdminDashboardComponent),

  canActivate: [roleGuard('Admin')],
},

  // =====================================================
  // ADMIN COURSES
  // =====================================================
  {
    path: 'admin/courses',
    component: AdminCourseList,
    canActivate: [roleGuard('Admin')],
  },

  // =====================================================
  // COURSE DETAIL
  // =====================================================
  {
    path: 'courses/:id',
    loadComponent: () =>
      import('./features/course-detail/course-detail')
        .then(m => m.CourseDetailComponent),
  },

  // =====================================================
  // ENROLLMENT
  // =====================================================
  {
    path: 'enroll',
    loadComponent: () =>
      import('./features/enrollment-form/enrollment-form')
        .then(m => m.EnrollmentFormComponent),
  },

  // =====================================================
  // ENROLLMENTS
  // =====================================================
  {
    path: 'enrollments',
    loadComponent: () =>
      import('./features/enrollment-list/enrollment-list.component')
        .then(m => m.EnrollmentListComponent),
  },

  // =====================================================
  // GRADE SUBMISSION
  // =====================================================
  {
    path: 'grade-submission',
    loadComponent: () =>
      import('./features/grade-submission/grade-submission.component')
        .then(m => m.GradeSubmissionComponent),

    canActivate: [roleGuard('Instructor')],
  },

  // =====================================================
  // UNAUTHORIZED
  // =====================================================
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./pages/unauthorized/unauthorized.component')
        .then(m => m.UnauthorizedComponent),
  },

  // =====================================================
  // course-catalog
  // =====================================================
  {
    path: 'courses',
    loadComponent: () =>
      import('./features/course-detail/course-detail')
        .then(m => m.CourseDetailComponent),

    canActivate: [roleGuard('Student')],
  },


  // =====================================================
  // DEFAULT → LOGIN
  // =====================================================
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  // =====================================================
  // UNKNOWN ROUTE → LOGIN
  // =====================================================
  {
    path: '**',
    redirectTo: 'login',
  },
];