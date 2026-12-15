import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CourseService } from '../../core/services/course.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { LessonSidebar } from '../../shared/components/lesson-sidebar/lesson-sidebar';
import { LessonContent } from '../../shared/components/lesson-content/lesson-content';
import { Course, Lesson, Module } from '../../shared/models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-learn',
  imports: [RouterLink, LessonSidebar, LessonContent],
  templateUrl: "learn.html",
  styleUrl: "learn.css"
})
export class Learn {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly courseService = inject(CourseService);
  private readonly enrollmentService = inject(EnrollmentService);
  private  readonly authService = inject(AuthService);

  readonly courseId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('courseId') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('courseId') ?? '' }
  );

  readonly lessonId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('lessonId') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('lessonId') ?? '' }
  );

  readonly course = signal<Course | undefined>(undefined);
  readonly modules = signal<Module[]>([]);
  readonly lessonsByModule = signal<Record<string, Lesson[]>>({});
  readonly allLessons = signal<Lesson[]>([]);
  readonly isLoading = signal<boolean>(true);

  // Пройденные уроки (для UI) — берём из прогресса записи
  readonly completedLessonIds = computed<Set<string>>(() => {
    const progress = this.enrollmentService.getProgress(this.courseId());
    // Для простоты считаем, что пройдены первые N уроков
    const count = progress?.completedLessons ?? 0;
    const ids = new Set<string>();
    this.allLessons().slice(0, count).forEach((l) => ids.add(l.id));
    return ids;
  });

  readonly currentLesson = computed<Lesson | undefined>(() =>
    this.allLessons().find((l) => l.id === this.lessonId())
  );

  readonly isCurrentCompleted = computed(() =>
    this.completedLessonIds().has(this.lessonId())
  );

  readonly currentIndex = computed(() =>
    this.allLessons().findIndex((l) => l.id === this.lessonId())
  );

  readonly prevLesson = computed(() => {
    const idx = this.currentIndex();
    return idx > 0 ? this.allLessons()[idx - 1] : undefined;
  });

  readonly nextLesson = computed(() => {
    const idx = this.currentIndex();
    const all = this.allLessons();
    return idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined;
  });

  private loadToken = 0;

  constructor() {
    effect(() => {
      const cid = this.courseId();
      if (cid) void this.load(cid);
    });
  }

  private async load(courseId: string): Promise<void> {
    const token = ++this.loadToken;
    this.isLoading.set(true);

    const course = await this.courseService.getCourseById(courseId);
    if (token !== this.loadToken) return;

    // ✅ НОВОЕ: проверка доступа к курсу
    if (course) {
      const user = this.authService.currentUser();
      const isOwner = user?.id === course.instructor.id;
      const isAdmin = user?.role === 'admin';
      const isDraft = course.status === 'draft';

      if (isDraft && !isOwner && !isAdmin) {
        // Черновик доступен только автору и админу
        this.course.set(undefined);
        this.isLoading.set(false);
        return;
      }
    }

    this.course.set(course);
    if (!course) {
      this.isLoading.set(false);
      return;
    }

    const modules = await this.courseService.getModulesByCourseId(courseId);
    if (token !== this.loadToken) return;
    this.modules.set(modules);

    const entries = await Promise.all(
      modules.map(
        async (m) =>
          [m.id, await this.courseService.getLessonsByModuleId(m.id)] as const
      )
    );
    if (token !== this.loadToken) return;

    const map = Object.fromEntries(entries);
    this.lessonsByModule.set(map);

    const flat = modules
      .slice()
      .sort((a, b) => a.order - b.order)
      .flatMap((m) =>
        (map[m.id] ?? []).slice().sort((a, b) => a.order - b.order)
      );
    this.allLessons.set(flat);

    this.isLoading.set(false);
  }

  goToLesson(lessonId: string): void {
    this.router.navigate(['/learn', this.courseId(), lessonId]);
  }

  async markCompleted(): Promise<void> {
    const lid = this.lessonId();
    const cid = this.courseId();
    if (!lid || !cid) return;

    const success = await this.enrollmentService.markLessonCompleted(cid, lid);
    if (!success) return;

    const next = this.nextLesson();
    if (next) {
      setTimeout(() => this.goToLesson(next.id), 600);
    }
  }
}
