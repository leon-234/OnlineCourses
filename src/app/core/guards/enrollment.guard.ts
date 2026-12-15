import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { EnrollmentService } from '../services/enrollment.service';
import { AuthService } from '../services/auth.service';
import { CourseService } from '../services/course.service';

export const enrollmentGuard: CanActivateFn = async (route) => {
  const authService = inject(AuthService);
  const enrollmentService = inject(EnrollmentService);
  const courseService = inject(CourseService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.parseUrl('/auth');
  }

  const courseId = route.paramMap.get('courseId');
  if (!courseId) return router.parseUrl('/courses');

  if (!enrollmentService.isEnrolled(courseId)) {
    return router.parseUrl(`/courses/${courseId}`);
  }

  // ✅ НОВОЕ: проверяем статус курса
  const course = await courseService.getCourseById(courseId);
  if (course && course.status === 'draft') {
    const user = authService.currentUser();
    const isOwner = user?.id === course.instructor.id;
    const isAdmin = user?.role === 'admin';

    if (!isOwner && !isAdmin) {
      // Черновик — только автор и админ
      return router.parseUrl('/profile');
    }
  }

  return true;
};
