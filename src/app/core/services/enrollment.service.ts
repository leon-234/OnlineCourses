import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Course, CourseProgress } from '../../shared/models';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';
import { CourseService } from './course.service';

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private apiUrl = environment.apiUrl;

  private enrollmentsSignal = signal<CourseProgress[]>([]);
  private isProcessingSignal = signal<boolean>(false);

  readonly enrollments = this.enrollmentsSignal.asReadonly();
  readonly isProcessing = this.isProcessingSignal.asReadonly();

  readonly myEnrollments = computed(() => {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return [];
    return this.enrollmentsSignal().filter((e) => e.userId === userId);
  });

  readonly enrolledCourseIds = computed(() =>
    new Set(this.myEnrollments().map((e) => e.courseId))
  );

  readonly enrolledCount = computed(() => this.myEnrollments().length);

// записи по курсам, которые реально видны в "Моём обучении"
// (исключаем черновики — они скрыты и в Profile)
  readonly visibleEnrollments = computed(() => {
    const enrollments = this.myEnrollments();
    const courses = this.courseService.courses();

    // Пока курсы ещё не загружены — не показываем 0, чтобы счётчик не мигал
    if (courses.length === 0) return enrollments;

    return enrollments.filter((e) => {
      const course = courses.find((c) => c.id === e.courseId);
      // Курс удалён или недоступен — запись тоже не показываем
      if (!course) return false;
      // Черновик скрыт из обучения
      return course.status !== 'draft';
    });
  });

  readonly visibleEnrolledCount = computed(() => this.visibleEnrollments().length);

  async loadEnrollments(): Promise<void> {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return;

    try {
      // ✅ ИСПРАВЛЕНО: используем правильный эндпоинт
      const records = await firstValueFrom(
        this.http.get<CourseProgress[]>(`${this.apiUrl}/enrollments?userId=${userId}`)
      );
      this.enrollmentsSignal.set(records);
    } catch (error) {
      console.error('Failed to load enrollments:', error);
    }
  }

  isEnrolled(courseId: string): boolean {
    return this.enrolledCourseIds().has(courseId);
  }

  getProgress(courseId: string): CourseProgress | undefined {
    return this.myEnrollments().find((e) => e.courseId === courseId);
  }

  async enroll(course: Course): Promise<boolean> {
    const user = this.auth.currentUser();
    if (!user || this.isEnrolled(course.id)) return false;

    this.isProcessingSignal.set(true);
    try {
      const enrollment: CourseProgress = {
        id: `enr-${Date.now()}`,
        userId: user.id,
        courseId: course.id,
        enrolledAt: new Date(),
        completedLessons: 0,
        totalLessons: course.lessonsCount,
        percentage: 0,
      };

      const created = await firstValueFrom(
        this.http.post<CourseProgress>(`${this.apiUrl}/enrollments`, enrollment)
      );
      this.enrollmentsSignal.update((list) => [...list, created]);
      return true;
    } catch {
      return false;
    } finally {
      this.isProcessingSignal.set(false);
    }
  }

  async unenroll(courseId: string): Promise<void> {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return;

    this.isProcessingSignal.set(true);
    try {
      const enrollment = this.myEnrollments().find((e) => e.courseId === courseId);
      if (enrollment) {
        await firstValueFrom(
          this.http.delete(`${this.apiUrl}/enrollments/${enrollment.id}`)
        );
        this.enrollmentsSignal.update((list) =>
          list.filter((e) => e.id !== enrollment.id)
        );
      }
    } finally {
      this.isProcessingSignal.set(false);
    }
  }

  // ✅ ИСПРАВЛЕНО: асинхронное сохранение прогресса на сервер
  async markLessonCompleted(courseId: string, lessonId: string): Promise<boolean> {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return false;

    const enrollment = this.myEnrollments().find((e) => e.courseId === courseId);
    if (!enrollment) return false;

    const newCompleted = Math.min(enrollment.completedLessons + 1, enrollment.totalLessons);
    const percentage = Math.round((newCompleted / enrollment.totalLessons) * 100);

    const updatedEnrollment = {
      ...enrollment,
      completedLessons: newCompleted,
      percentage,
      lastLessonId: lessonId,
      completedAt: percentage === 100 ? new Date() : enrollment.completedAt,
    };

    try {
      // Сохраняем на сервер
      await firstValueFrom(
        this.http.patch(`${this.apiUrl}/enrollments/${enrollment.id}`, updatedEnrollment)
      );

      // Обновляем локальный сигнал
      this.enrollmentsSignal.update((list) =>
        list.map((e) => (e.id === enrollment.id ? updatedEnrollment : e))
      );

      return true;
    } catch {
      console.error('Failed to save progress');
      return false;
    }
  }

  // Сигнал для ВСЕХ записей платформы (не только текущего пользователя)
  private allEnrollmentsSignal = signal<CourseProgress[]>([]);
  readonly allEnrollments = this.allEnrollmentsSignal.asReadonly();

// Общее количество записей на платформе
  readonly totalPlatformEnrollments = computed(() => this.allEnrollmentsSignal().length);

// Общий доход платформы
  readonly totalPlatformRevenue = computed(() => {
    const courses = this.courseService.courses(); // нужна инъекция CourseService
    return this.allEnrollmentsSignal().reduce((sum, enrollment) => {
      const course = courses.find(c => c.id === enrollment.courseId);
      return sum + (course?.price ?? 0);
    }, 0);
  });

// Метод загрузки всех записей
  async loadAllEnrollments(): Promise<void> {
    try {
      const all = await firstValueFrom(
        this.http.get<CourseProgress[]>(`${this.apiUrl}/enrollments`)
      );
      this.allEnrollmentsSignal.set(all);
    } catch (error) {
      console.error('Failed to load all enrollments:', error);
    }
  }
}
