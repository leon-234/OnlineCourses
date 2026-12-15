import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Course, Lesson, Module } from '../../shared/models';
import { AuthService } from './auth.service';
import { CourseService } from './course.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class InstructorService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly apiUrl = environment.apiUrl;

  private modulesSignal = signal<Module[]>([]);
  private lessonsSignal = signal<Lesson[]>([]);

  readonly modules = this.modulesSignal.asReadonly();
  readonly lessons = this.lessonsSignal.asReadonly();

  /** Курсы текущего преподавателя (берем из общего кэша курсов) */
  readonly myCourses = computed(() => {
    const instructorId = this.auth.currentUser()?.id;
    if (!instructorId) return [];
    return this.courseService.getCoursesByInstructor(instructorId);
  });

  readonly myCoursesCount = computed(() => this.myCourses().length);
  readonly publishedCoursesCount = computed(
    () => this.myCourses().filter((c) => c.status === 'published').length
  );
  readonly draftCoursesCount = computed(
    () => this.myCourses().filter((c) => c.status === 'draft').length
  );
  readonly totalStudents = computed(() =>
    this.myCourses().reduce((sum, c) => sum + c.studentsCount, 0)
  );

  // ===== Модули =====

  async addModule(module: Omit<Module, 'id'>): Promise<Module> {
    try {
      // POST /modules
      const newModule = await firstValueFrom(
        this.http.post<Module>(`${this.apiUrl}/modules`, module)
      );
      this.modulesSignal.update((list) => [...list, newModule]);
      return newModule;
    } catch (error) {
      console.error('Error adding module:', error);
      throw error;
    }
  }

  async updateModule(id: string, patch: Partial<Module>): Promise<void> {
    try {
      // PATCH /modules/{id}
      await firstValueFrom(
        this.http.patch(`${this.apiUrl}/modules/${id}`, patch)
      );
      this.modulesSignal.update((list) =>
        list.map((m) => (m.id === id ? { ...m, ...patch } : m))
      );
    } catch (error) {
      console.error('Error updating module:', error);
    }
  }

  async deleteModule(id: string): Promise<void> {
    try {
      // DELETE /modules/{id}
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/modules/${id}`)
      );
      this.modulesSignal.update((list) => list.filter((m) => m.id !== id));
      // Каскадное удаление уроков модуля
      this.lessonsSignal.update((list) => list.filter((l) => l.moduleId !== id));
    } catch (error) {
      console.error('Error deleting module:', error);
    }
  }

  getModulesByCourseId(courseId: string): Module[] {
    return this.modulesSignal()
      .filter((m) => m.courseId === courseId)
      .sort((a, b) => a.order - b.order);
  }

  // ===== Уроки =====

  async addLesson(lesson: Omit<Lesson, 'id'>): Promise<Lesson> {
    try {
      // POST /lessons
      const newLesson = await firstValueFrom(
        this.http.post<Lesson>(`${this.apiUrl}/lessons`, lesson)
      );
      this.lessonsSignal.update((list) => [...list, newLesson]);
      return newLesson;
    } catch (error) {
      console.error('Error adding lesson:', error);
      throw error;
    }
  }

  async updateLesson(id: string, patch: Partial<Lesson>): Promise<void> {
    try {
      // PATCH /lessons/{id}
      await firstValueFrom(
        this.http.patch(`${this.apiUrl}/lessons/${id}`, patch)
      );
      this.lessonsSignal.update((list) =>
        list.map((l) => (l.id === id ? { ...l, ...patch } : l))
      );
    } catch (error) {
      console.error('Error updating lesson:', error);
    }
  }

  async deleteLesson(id: string): Promise<void> {
    try {
      // DELETE /lessons/{id}
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/lessons/${id}`)
      );
      this.lessonsSignal.update((list) => list.filter((l) => l.id !== id));
    } catch (error) {
      console.error('Error deleting lesson:', error);
    }
  }

  getLessonsByModuleId(moduleId: string): Lesson[] {
    return this.lessonsSignal()
      .filter((l) => l.moduleId === moduleId)
      .sort((a, b) => a.order - b.order);
  }
}
