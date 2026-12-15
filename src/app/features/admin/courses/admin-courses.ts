import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { Course, CourseStatus } from '../../../shared/models';
import { PricePipe } from '../../../shared/pipes';

@Component({
  selector: 'app-admin-courses',
  imports: [RouterLink, PricePipe],
  templateUrl: "admin-courses.html",
  styleUrl: "admin-courses.css"
})
export class AdminCourses {
  private readonly courseService = inject(CourseService);

  readonly statusFilter = signal<string>('');

  readonly filteredCourses = computed(() => {
    const courses = this.courseService.courses();
    const filter = this.statusFilter();
    if (!filter) return courses;
    return courses.filter((c) => c.status === filter);
  });

  onStatusFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(value);
  }

  async onStatusChange(course: Course, event: Event): Promise<void> {
    const newStatus = (event.target as HTMLSelectElement).value as CourseStatus;
    await this.courseService.changeStatus(course.id, newStatus);
  }

  async deleteCourse(course: Course): Promise<void> {
    if (!confirm(`Удалить курс «${course.title}»? Это действие необратимо.`)) return;
    await this.courseService.deleteCourse(course.id);
  }
}
