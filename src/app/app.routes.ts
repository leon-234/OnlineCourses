import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { enrollmentGuard } from './core/guards/enrollment.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/home/home').then((m) => m.Home),
      },
      {
        path: 'courses',
        loadComponent: () =>
          import('./features/courses/courses').then((m) => m.Courses),
      },
      {
        path: 'courses/:id',
        loadComponent: () =>
          import('./features/course-detail/course-detail').then(
            (m) => m.CourseDetail
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile').then((m) => m.Profile),
        canActivate: [authGuard],
      },
    ],
  },
  {
    path: 'learn',
    loadComponent: () =>
      import('./layout/learn-layout/learn-layout').then((m) => m.LearnLayout),
    canActivate: [authGuard],
    children: [
      {
        path: ':courseId/:lessonId',
        loadComponent: () =>
          import('./features/learn/learn').then((m) => m.Learn),
        canActivate: [enrollmentGuard],
      },
    ],
  },
  // ===== Панель преподавателя =====
  {
    path: 'instructor',
    loadComponent: () =>
      import('./layout/instructor-layout/instructor-layout').then(
        (m) => m.InstructorLayout
      ),
    canActivate: [roleGuard(['instructor'])],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/instructor/dashboard/instructor-dashboard').then(
            (m) => m.InstructorDashboard
          ),
      },
      {
        path: 'courses/new',
        loadComponent: () =>
          import('./features/instructor/course-form/instructor-course-form').then(
            (m) => m.InstructorCourseForm
          ),
      },
      {
        path: 'courses/:id/edit',
        loadComponent: () =>
          import('./features/instructor/course-form/instructor-course-form').then(
            (m) => m.InstructorCourseForm
          ),
      },
      {
        path: 'courses/:id/curriculum',
        loadComponent: () =>
          import('./features/instructor/curriculum/curriculum').then(
            (m) => m.Curriculum
          ),
      },
    ],
  },
  // ===== Админ-панель (заглушка для следующего этапа) =====
  {
    path: 'admin',
    loadComponent: () =>
      import('./layout/admin-layout/admin-layout').then((m) => m.AdminLayout),
    canActivate: [roleGuard(['admin'])],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard').then(
            (m) => m.AdminDashboard
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/users/admin-users').then((m) => m.AdminUsers),
      },
      {
        path: 'courses',
        loadComponent: () =>
          import('./features/admin/courses/admin-courses').then(
            (m) => m.AdminCourses
          ),
      },
    ],
  },
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth/auth').then((m) => m.Auth),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
