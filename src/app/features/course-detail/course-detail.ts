import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { CourseService } from '../../core/services/course.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { Course, Lesson, Module } from '../../shared/models';
import { CourseCurriculum } from '../../shared/components/course-curriculum/course-curriculum';
import {
  DurationPipe,
  LevelPipe,
  PluralPipe,
  PricePipe,
  RatingPipe,
} from '../../shared/pipes';

@Component({
  selector: 'app-course-detail',
  imports: [
    RouterLink,
    CourseCurriculum,
    LevelPipe,
    PricePipe,
    DurationPipe,
    RatingPipe,
    PluralPipe,
  ],
  templateUrl: "course-detail.html",
  styleUrl: "course-detail.css",
})
export class CourseDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly enrollmentService = inject(EnrollmentService);
  private readonly auth = inject(AuthService);

  /** id из роута как сигнал — реагируем на переходы между курсами */
  readonly courseId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  readonly course = signal<Course | undefined>(undefined);
  readonly modules = signal<Module[]>([]);
  readonly lessonsByModule = signal<Record<string, Lesson[]>>({});
  readonly isLoading = signal<boolean>(true);

  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly isProcessing = this.enrollmentService.isProcessing;

  readonly isEnrolled = computed(() => {
    const course = this.course();
    return course ? this.enrollmentService.isEnrolled(course.id) : false;
  });

  /** Защита от race condition при быстрой смене id */
  private loadToken = 0;

  constructor() {
    effect(() => {
      const id = this.courseId();
      void this.load(id);
    });
  }

  private async load(id: string): Promise<void> {
    const token = ++this.loadToken;

    this.isLoading.set(true);
    this.course.set(undefined);
    this.modules.set([]);
    this.lessonsByModule.set({});

    const course = await this.courseService.getCourseById(id);
    if (token !== this.loadToken) return;

    // ✅ НОВОЕ: проверка доступа к курсу
    if (course) {
      const user = this.auth.currentUser();
      const isOwner = user?.id === course.instructor.id;
      const isAdmin = user?.role === 'admin';
      const isPublished = course.status === 'published';
      const isArchived = course.status === 'archived';

      if (course.status === 'draft' && !isOwner && !isAdmin) {
        this.course.set(undefined);
        this.isLoading.set(false);
        return;
      }

      // Архивный курс виден только тем, кто на него записан, автору или админу
      if (isArchived && !isOwner && !isAdmin) {
        const isEnrolled = this.enrollmentService.isEnrolled(course.id);
        if (!isEnrolled) {
          this.course.set(undefined);
          this.isLoading.set(false);
          return;
        }
      }
    }

    this.course.set(course);
    if (!course) {
      this.isLoading.set(false);
      return;
    }

    const modules = await this.courseService.getModulesByCourseId(course.id);
    if (token !== this.loadToken) return;
    this.modules.set(modules);

    const entries = await Promise.all(
      modules.map(
        async (m) =>
          [m.id, await this.courseService.getLessonsByModuleId(m.id)] as const
      )
    );
    if (token !== this.loadToken) return;

    this.lessonsByModule.set(Object.fromEntries(entries));
    this.isLoading.set(false);
  }

  async onEnroll(): Promise<void> {
    const course = this.course();
    if (!course) return;

    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/auth'], {
        queryParams: { returnUrl: `/courses/${course.id}` },
      });
      return;
    }

    await this.enrollmentService.enroll(course);
  }

  async onUnenroll(): Promise<void> {
    const course = this.course();
    if (course) await this.enrollmentService.unenroll(course.id);
  }

  goToLearning(): void {
    // ✅ Теперь сразу ведём в профиль, откуда пользователь сам выберет курс
    this.router.navigate(['/profile']);
  }
}
