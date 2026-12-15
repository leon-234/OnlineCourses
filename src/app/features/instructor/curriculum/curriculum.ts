import { Component, computed, effect, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CourseService } from '../../../core/services/course.service';
import { InstructorService } from '../../../core/services/instructor.service';
import { Course, Lesson, LessonType, Module } from '../../../shared/models';
import { DurationPipe, PluralPipe } from '../../../shared/pipes';

type ModalType = 'module' | 'lesson' | null;
type ModalMode = 'create' | 'edit';

@Component({
  selector: 'app-instructor-curriculum',
  imports: [ReactiveFormsModule, RouterLink, DurationPipe, PluralPipe],
  templateUrl: "curriculum.html",
  styleUrl: "curriculum.css"
})
export class Curriculum {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly instructorService = inject(InstructorService);

  readonly courseId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  readonly course = signal<Course | undefined>(undefined);
  readonly isLoading = signal<boolean>(true);
  readonly isSaving = signal<boolean>(false);

  readonly modalType = signal<ModalType>(null);
  readonly modalMode = signal<ModalMode>('create');
  readonly editingModuleId = signal<string | null>(null);
  readonly editingLessonId = signal<string | null>(null);
  readonly currentModuleIdForLesson = signal<string | null>(null);

  readonly modules = computed(() =>
    this.instructorService.getModulesByCourseId(this.courseId())
  );

  readonly moduleForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    duration: [60, [Validators.required, Validators.min(1)]],
  });

  readonly lessonForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    type: ['video' as LessonType, Validators.required],
    duration: [15, [Validators.required, Validators.min(1)]],
    videoUrl: [''],
    content: [''],
    isFree: [false],
  });

  private readonly lessonIcons: Record<LessonType, string> = {
    video: '🎬',
    text: '📄',
    quiz: '❓',
    assignment: '📝',
  };

  private readonly typeLabels: Record<LessonType, string> = {
    video: 'Видео',
    text: 'Текст',
    quiz: 'Тест',
    assignment: 'Задание',
  };

  constructor() {
    effect(() => {
      const id = this.courseId();
      if (id) void this.loadCourse(id);
    });
  }

  private async loadCourse(courseId: string): Promise<void> {
    this.isLoading.set(true);
    const course = await this.courseService.getCourseById(courseId);
    this.course.set(course);
    this.isLoading.set(false);
  }

  lessonsFor(moduleId: string): Lesson[] {
    return this.instructorService.getLessonsByModuleId(moduleId);
  }

  lessonIcon(type: LessonType): string {
    return this.lessonIcons[type];
  }

  typeLabel(type: LessonType): string {
    return this.typeLabels[type];
  }

  // ===== Модули =====

  openModuleModal(mode: ModalMode, module?: Module): void {
    this.modalType.set('module');
    this.modalMode.set(mode);
    this.editingModuleId.set(module?.id ?? null);

    if (mode === 'edit' && module) {
      this.moduleForm.patchValue({
        title: module.title,
        description: module.description ?? '',
        duration: module.duration,
      });
    } else {
      this.moduleForm.reset({
        title: '',
        description: '',
        duration: 60,
      });
    }
  }

  async saveModule(): Promise<void> {
    if (this.moduleForm.invalid) {
      this.moduleForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const value = this.moduleForm.value;
    const courseId = this.courseId();
    const modules = this.modules();
    const maxOrder = modules.reduce((max, m) => Math.max(max, m.order), 0);

    if (this.modalMode() === 'create') {
      await this.instructorService.addModule({
        courseId,
        title: value.title!,
        description: value.description || undefined,
        order: maxOrder + 1,
        lessonsCount: 0,
        duration: value.duration!,
      });
    } else {
      const moduleId = this.editingModuleId();
      if (moduleId) {
        await this.instructorService.updateModule(moduleId, {
          title: value.title!,
          description: value.description || undefined,
          duration: value.duration!,
        });
      }
    }

    this.isSaving.set(false);
    this.closeModal();
  }

  async deleteModule(module: Module): Promise<void> {
    if (!confirm(`Удалить модуль «${module.title}» и все его уроки?`)) return;
    await this.instructorService.deleteModule(module.id);
  }

  // ===== Уроки =====

  openLessonModal(mode: ModalMode, moduleId: string, lesson?: Lesson): void {
    this.modalType.set('lesson');
    this.modalMode.set(mode);
    this.currentModuleIdForLesson.set(moduleId);
    this.editingLessonId.set(lesson?.id ?? null);

    if (mode === 'edit' && lesson) {
      this.lessonForm.patchValue({
        title: lesson.title,
        description: lesson.description ?? '',
        type: lesson.type,
        duration: lesson.duration,
        videoUrl: lesson.videoUrl ?? '',
        content: lesson.content ?? '',
        isFree: lesson.isFree ?? false,
      });
    } else {
      this.lessonForm.reset({
        title: '',
        description: '',
        type: 'video',
        duration: 15,
        videoUrl: '',
        content: '',
        isFree: false,
      });
    }
  }

  async saveLesson(): Promise<void> {
    if (this.lessonForm.invalid) {
      this.lessonForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const value = this.lessonForm.value;
    const moduleId = this.currentModuleIdForLesson()!;
    const lessons = this.lessonsFor(moduleId);
    const maxOrder = lessons.reduce((max, l) => Math.max(max, l.order), 0);

    if (this.modalMode() === 'create') {
      await this.instructorService.addLesson({
        moduleId,
        title: value.title!,
        description: value.description || undefined,
        type: value.type as LessonType,
        order: maxOrder + 1,
        duration: value.duration!,
        videoUrl: value.videoUrl || undefined,
        content: value.content || undefined,
        isFree: value.isFree ?? false,
      });
    } else {
      const lessonId = this.editingLessonId();
      if (lessonId) {
        await this.instructorService.updateLesson(lessonId, {
          title: value.title!,
          description: value.description || undefined,
          type: value.type as LessonType,
          duration: value.duration!,
          videoUrl: value.videoUrl || undefined,
          content: value.content || undefined,
          isFree: value.isFree ?? false,
        });
      }
    }

    this.isSaving.set(false);
    this.closeModal();
  }

  async deleteLesson(lesson: Lesson): Promise<void> {
    if (!confirm(`Удалить урок «${lesson.title}»?`)) return;
    await this.instructorService.deleteLesson(lesson.id);
  }

  closeModal(): void {
    this.modalType.set(null);
    this.editingModuleId.set(null);
    this.editingLessonId.set(null);
    this.currentModuleIdForLesson.set(null);
  }
}
