import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { CourseService } from '../../../core/services/course.service';
import { Course, CourseLevel, CourseStatus } from '../../../shared/models';

@Component({
  selector: 'app-instructor-course-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: "instructor-course-form.html",
  styleUrl: "instructor-course-form.css"
})
export class InstructorCourseForm {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);

  readonly courseId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id'))),
    { initialValue: null }
  );

  readonly isEditMode = computed(() => !!this.courseId());
  readonly course = signal<Course | undefined>(undefined);
  readonly isLoading = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);

  // ✅ НОВОЕ: категории загружаются с сервера
  readonly categories = signal<any[]>([]);

  // ✅ НОВОЕ: состояние модального окна
  readonly isCategoryModalOpen = signal<boolean>(false);
  readonly isCategorySaving = signal<boolean>(false);
  readonly categoryError = signal<string | null>(null);

  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    shortDescription: [''],
    description: ['', Validators.required],
    thumbnail: [''],
    level: ['beginner' as CourseLevel, Validators.required],
    status: ['draft' as CourseStatus, Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    duration: [60, [Validators.required, Validators.min(1)]],
    lessonsCount: [1, [Validators.required, Validators.min(1)]],
    categoryId: ['', Validators.required], // ✅ теперь обязательна
    tags: [''],
  });

  // ✅ НОВОЕ: форма для новой категории
  readonly categoryForm = this.fb.group({
    name: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    icon: ['📚'],
    description: [''],
  });

  constructor() {
    effect(() => {
      const id = this.courseId();
      if (id) void this.loadCourse(id);
    });

    // ✅ НОВОЕ: загружаем категории при инициализации
    void this.loadCategories();
  }

  private async loadCategories(): Promise<void> {
    const cats = await this.courseService.getCategories();
    this.categories.set(cats);
  }

  private async loadCourse(id: string): Promise<void> {
    this.isLoading.set(true);
    const course = await this.courseService.getCourseById(id);
    this.course.set(course);

    if (course) {
      this.form.patchValue({
        title: course.title,
        shortDescription: course.shortDescription ?? '',
        description: course.description,
        thumbnail: course.thumbnail ?? '',
        level: course.level,
        status: course.status,
        price: course.price,
        duration: course.duration,
        lessonsCount: course.lessonsCount,
        categoryId: course.category?.id ?? '',
        tags: course.tags.join(', '),
      });
    }
    this.isLoading.set(false);
  }

  // ✅ НОВОЕ: методы модального окна
  openCategoryModal(): void {
    this.isCategoryModalOpen.set(true);
    this.categoryError.set(null);
    this.categoryForm.reset({ name: '', slug: '', icon: '📚', description: '' });
  }

  closeCategoryModal(): void {
    this.isCategoryModalOpen.set(false);
    this.categoryError.set(null);
  }

  async onCreateCategory(): Promise<void> {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.isCategorySaving.set(true);
    this.categoryError.set(null);

    try {
      const value = this.categoryForm.value;
      const newCategory = await this.courseService.createCategory({
        name: value.name!,
        slug: value.slug!,
        icon: value.icon || '📚',
        description: value.description || undefined,
      });

      // Обновляем список категорий
      await this.loadCategories();

      // Автоматически выбираем новую категорию
      this.form.patchValue({ categoryId: newCategory.id });

      this.closeCategoryModal();
    } catch (error: any) {
      this.categoryError.set(error?.error?.message || 'Не удалось создать категорию');
    } finally {
      this.isCategorySaving.set(false);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const value = this.form.value;
    const instructor = this.authService.currentUser()!;

    const payload = {
      title: value.title!,
      shortDescription: value.shortDescription || undefined,
      description: value.description!,
      thumbnail: value.thumbnail || undefined,
      level: value.level as CourseLevel,
      status: value.status as CourseStatus,
      price: value.price!,
      currency: 'RUB',
      duration: value.duration!,
      lessonsCount: value.lessonsCount!,
      tags: (value.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
      instructorId: instructor.id,
      categoryId: value.categoryId!,
    };

    if (this.isEditMode()) {
      await this.courseService.updateCourse(this.courseId()!, payload);
    } else {
      await this.courseService.createCourse(payload);
    }

    this.isSaving.set(false);
    this.router.navigate(['/instructor/dashboard']);
  }
}
