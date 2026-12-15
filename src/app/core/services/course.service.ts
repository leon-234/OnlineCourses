import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Course, CourseFilter, Lesson, Module } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private coursesSignal = signal<Course[]>([]);
  private filterSignal = signal<CourseFilter>({});
  private isLoadingSignal = signal<boolean>(false);

  readonly courses = this.coursesSignal.asReadonly();
  readonly filter = this.filterSignal.asReadonly();
  readonly isLoading = this.isLoadingSignal.asReadonly();

  readonly filteredCourses = computed(() => {
    const courses = this.coursesSignal();
    const filter = this.filterSignal();

    return courses
      .filter((course) => {
        // ✅ НОВОЕ: показываем только опубликованные курсы
        if (course.status !== 'published') return false;

        if (filter.categoryId && course.category.id !== filter.categoryId) return false;
        if (filter.level && course.level !== filter.level) return false;
        if (filter.minPrice !== undefined && course.price < filter.minPrice) return false;
        if (filter.maxPrice !== undefined && course.price > filter.maxPrice) return false;
        if (filter.search) {
          const search = filter.search.toLowerCase();
          const matchesTitle = course.title.toLowerCase().includes(search);
          const matchesDescription = course.description.toLowerCase().includes(search);
          const matchesTags = course.tags.some((t) => t.toLowerCase().includes(search));
          if (!matchesTitle && !matchesDescription && !matchesTags) return false;
        }
        return true;
      })
      .sort((a, b) => this.sortCourses(a, b, filter));
  });

  readonly categories = computed(() => {
    const uniqueCategories = new Map<string, Course['category']>();
    this.coursesSignal().forEach((course) => {
      uniqueCategories.set(course.category.id, course.category);
    });
    return Array.from(uniqueCategories.values());
  });

  readonly totalCourses = computed(() => this.coursesSignal().length);
  readonly filteredCount = computed(() => this.filteredCourses().length);
  readonly publishedCoursesCount = computed(
    () => this.coursesSignal().filter((c) => c.status === 'published').length
  );

  async getAllCourses(): Promise<Course[]> {
    this.isLoadingSignal.set(true);
    try {
      const courses = await firstValueFrom(this.http.get<Course[]>(`${this.apiUrl}/courses`));
      this.coursesSignal.set(courses);
      return courses;
    } catch {
      return [];
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async getCourseById(id: string): Promise<Course | undefined> {
    this.isLoadingSignal.set(true);
    try {
      return await firstValueFrom(this.http.get<Course>(`${this.apiUrl}/courses/${id}`));
    } catch {
      return undefined;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async getModulesByCourseId(courseId: string): Promise<Module[]> {
    try {
      const modules = await firstValueFrom(this.http.get<Module[]>(`${this.apiUrl}/courses/${courseId}/modules`));
      return modules.sort((a, b) => a.order - b.order);
    } catch {
      return [];
    }
  }

  async getLessonsByModuleId(moduleId: string): Promise<Lesson[]> {
    try {
      const lessons = await firstValueFrom(this.http.get<Lesson[]>(`${this.apiUrl}/courses/modules/${moduleId}/lessons`));
      return lessons.sort((a, b) => a.order - b.order);
    } catch {
      return [];
    }
  }

  async getFeaturedCourses(limit: number = 3): Promise<Course[]> {
    try {
      const courses = await firstValueFrom(this.http.get<Course[]>(`${this.apiUrl}/courses`));
      return [...courses].sort((a, b) => b.studentsCount - a.studentsCount).slice(0, limit);
    } catch {
      return [];
    }
  }

  getCoursesByInstructor(instructorId: string): Course[] {
    return this.coursesSignal().filter((c) => c.instructor.id === instructorId);
  }

  async createCourse(course: {
    title: string;
    description: string;
    shortDescription?: string;
    thumbnail?: string;
    instructorId: string;
    categoryId: string;
    level: Course['level'];
    status: Course['status'];
    price: number;
    currency: string;
    duration: number;
    lessonsCount: number;
    tags?: string[];
  }): Promise<Course> {
    this.isLoadingSignal.set(true);
    try {
      const newCourse = await firstValueFrom(
        this.http.post<Course>(`${this.apiUrl}/courses`, course)
      );
      this.coursesSignal.update((list) => [...list, newCourse]);
      return newCourse;
    } catch (error) {
      console.error('Error creating course:', error);
      throw error;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async updateCourse(id: string, patch: Partial<{
    title: string;
    description: string;
    shortDescription?: string;
    thumbnail?: string;
    instructorId: string;
    categoryId: string;
    level: Course['level'];
    status: Course['status'];
    price: number;
    currency: string;
    duration: number;
    lessonsCount: number;
    tags?: string[];
  }>): Promise<Course | undefined> {
    this.isLoadingSignal.set(true);
    try {
      const updated = await firstValueFrom(this.http.patch<Course>(`${this.apiUrl}/courses/${id}`, patch));
      this.coursesSignal.update((list) => list.map((c) => (c.id === id ? updated : c)));
      return updated;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async deleteCourse(id: string): Promise<boolean> {
    this.isLoadingSignal.set(true);
    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/courses/${id}`));
      this.coursesSignal.update((list) => list.filter((c) => c.id !== id));
      return true;
    } catch {
      return false;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async changeStatus(id: string, status: Course['status']): Promise<void> {
    await this.updateCourse(id, { status });
  }

  updateFilter(filter: Partial<CourseFilter>): void {
    this.filterSignal.update((current) => ({ ...current, ...filter }));
  }

  resetFilter(): void {
    this.filterSignal.set({});
  }

  private sortCourses(a: Course, b: Course, filter: CourseFilter): number {
    const order = filter.sortOrder === 'asc' ? 1 : -1;
    switch (filter.sortBy) {
      case 'rating': return (a.rating - b.rating) * order;
      case 'price': return (a.price - b.price) * order;
      case 'date': return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * order;
      case 'students': return (a.studentsCount - b.studentsCount) * order;
      default: return 0;
    }
  }

  // ===== Категории =====

  async getCategories(): Promise<any[]> {
    try {
      const categories = await firstValueFrom(
        this.http.get<any[]>(`${this.apiUrl}/categories`)
      );
      return categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  async createCategory(category: { name: string; slug: string; icon: string; description?: string }): Promise<any> {
    try {
      const newCategory = await firstValueFrom(
        this.http.post<any>(`${this.apiUrl}/categories`, category)
      );
      // Обновляем кэш курсов, чтобы категории пересчитались
      await this.getAllCourses();
      return newCategory;
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }

  async updateCategory(id: string, patch: Partial<{ name: string; slug: string; icon: string; description?: string }>): Promise<any> {
    try {
      const updated = await firstValueFrom(
        this.http.patch<any>(`${this.apiUrl}/categories/${id}`, patch)
      );
      await this.getAllCourses();
      return updated;
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/categories/${id}`)
      );
      await this.getAllCourses();
      return true;
    } catch (error) {
      console.error('Error deleting category:', error);
      return false;
    }
  }
}
