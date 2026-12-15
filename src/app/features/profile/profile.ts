import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CourseService } from '../../core/services/course.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { ProgressBar } from '../../shared/components/progress-bar/progress-bar';
import { PluralPipe, PricePipe } from '../../shared/pipes';
import { Course, CourseProgress } from '../../shared/models';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, ProgressBar, PluralPipe, PricePipe],
  templateUrl: "profile.html",
  styleUrl: "profile.css"
})
export class Profile implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly enrollmentService = inject(EnrollmentService);
  private readonly userService = inject(UserService);

  readonly isLoading = signal<boolean>(true);

  readonly userName = this.authService.userName;
  readonly userEmail = computed(() => this.authService.currentUser()?.email ?? '');
  readonly userRole = this.authService.userRole;
  readonly userAvatar = computed(() =>
    this.authService.currentUser()?.avatar ?? 'https://i.pravatar.cc/150?u=default'
  );
  private readonly firstLessonByCourse = signal<Record<string, string>>({});

  readonly roleLabel = computed(() => {
    const role = this.userRole();
    if (!role) return '';
    const labels: Record<string, string> = {
      student: 'Студент',
      instructor: 'Преподаватель',
      admin: 'Администратор',
    };
    return labels[role] ?? role;
  });

  // ===== ОБУЧЕНИЕ (для всех ролей) =====
  readonly myCourses = computed(() => {
    const enrollments = this.enrollmentService.myEnrollments();
    const allCourses = this.courseService.courses();

    return enrollments
      .map(enrollment => {
        const course = allCourses.find(c => c.id === enrollment.courseId);
        return course ? { course, enrollment } : null;
      })
      .filter((item): item is { course: Course; enrollment: CourseProgress } => {
        if (!item) return false;
        // ✅ НОВОЕ: скрываем черновики, показываем published и archived
        return item.course.status !== 'draft';
      });
  });

  readonly completedCoursesCount = computed(() =>
    this.myCourses().filter(item => item.enrollment.percentage === 100).length
  );

  readonly totalProgress = computed(() => {
    const courses = this.myCourses();
    if (courses.length === 0) return 0;
    const sum = courses.reduce((acc, item) => acc + item.enrollment.percentage, 0);
    return Math.round(sum / courses.length);
  });

  // ===== ПРЕПОДАВАТЕЛЬ =====
  readonly instructorCourses = computed(() => {
    const instructorId = this.authService.currentUser()?.id;
    if (!instructorId) return [];
    return this.courseService.courses().filter(c => c.instructor.id === instructorId);
  });

  readonly publishedCoursesCount = computed(() =>
    this.instructorCourses().filter(c => c.status === 'published').length
  );

  readonly totalStudents = computed(() =>
    this.instructorCourses().reduce((sum, c) => sum + c.studentsCount, 0)
  );

  readonly averageRating = computed(() => {
    const courses = this.instructorCourses().filter(c => c.rating > 0);
    if (courses.length === 0) return '0.0';
    const sum = courses.reduce((acc, c) => acc + c.rating, 0);
    return (sum / courses.length).toFixed(1);
  });

  // ===== АДМИН =====
  readonly totalUsers = this.userService.totalUsers;

  readonly totalCourses = this.courseService.totalCourses;
  readonly totalEnrollments = this.enrollmentService.totalPlatformEnrollments;
  readonly totalRevenue = this.enrollmentService.totalPlatformRevenue;

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.enrollmentService.loadEnrollments(),
      this.courseService.getAllCourses(),
      this.userService.loadUsers(),
    ]);

    //  НОВОЕ: загружаем первые уроки для курсов без lastLessonId
    await this.loadFirstLessons();

    const role = this.userRole();
    if (role === 'admin' || role === 'instructor') {
      await this.enrollmentService.loadAllEnrollments();
    }

    this.isLoading.set(false);
  }

  private async loadFirstLessons(): Promise<void> {
    const courses = this.myCourses();
    const firstLessonMap: Record<string, string> = {};

    await Promise.all(
      courses.map(async (item) => {
        // Если уже есть lastLessonId — не нужно грузить первый урок
        if (item.enrollment.lastLessonId) return;

        // Если уже загрузили — не грузим повторно
        if (this.firstLessonByCourse()[item.course.id]) return;

        try {
          const modules = await this.courseService.getModulesByCourseId(item.course.id);
          if (modules.length === 0) return;

          const firstModule = modules.reduce((min, m) => (m.order < min.order ? m : min));
          const lessons = await this.courseService.getLessonsByModuleId(firstModule.id);
          if (lessons.length === 0) return;

          const firstLesson = lessons.reduce((min, l) => (l.order < min.order ? l : min));
          firstLessonMap[item.course.id] = firstLesson.id;
        } catch {
          console.error(`Failed to load first lesson for course ${item.course.id}`);
        }
      })
    );

    if (Object.keys(firstLessonMap).length > 0) {
      this.firstLessonByCourse.update((map) => ({ ...map, ...firstLessonMap }));
    }
  }

  learnLink(item: { course: Course; enrollment: CourseProgress }): any[] {
    const courseId = item.course.id;

    // Если есть последний просмотренный урок — продолжаем с него
    if (item.enrollment.lastLessonId) {
      return ['/learn', courseId, item.enrollment.lastLessonId];
    }

    // Если знаем первый урок — ведём сразу на него
    const firstLessonId = this.firstLessonByCourse()[courseId];
    if (firstLessonId) {
      return ['/learn', courseId, firstLessonId];
    }

    // Fallback: первый урок ещё не загрузился — ведём на страницу курса
    return ['/courses', courseId];
  }

  progressLabel(enrollment: CourseProgress): string {
    return `Пройдено ${enrollment.completedLessons} из ${enrollment.totalLessons} уроков`;
  }

  statusLabel(status: Course['status']): string {
    const labels: Record<Course['status'], string> = {
      draft: 'Черновик',
      published: 'Опубликован',
      archived: 'В архиве',
    };
    return labels[status];
  }

  async unenroll(courseId: string): Promise<void> {
    if (confirm('Вы уверены, что хотите отписаться от этого курса? Прогресс будет потерян.')) {
      await this.enrollmentService.unenroll(courseId);
    }
  }
}
