import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { CourseCard } from '../../shared/components/course-card/course-card';
import { Course } from '../../shared/models';
import { PluralPipe } from '../../shared/pipes';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CourseCard, PluralPipe],
  templateUrl: "home.html" ,
  styleUrl: "home.css"
})

export class Home {
  private readonly courseService = inject(CourseService);

  readonly totalCourses = this.courseService.publishedCoursesCount;
  readonly categories = this.courseService.categories;

  readonly featuredCourses = computed<Course[]>(() => {
    return [...this.courseService.courses()]
      .filter((c) => c.status === 'published') // ✅ только опубликованные
      .sort((a, b) => b.studentsCount - a.studentsCount)
      .slice(0, 3);
  });

  readonly totalStudents = computed(() => {
    return this.courseService.courses().reduce((sum, c) => sum + c.studentsCount, 0);
  });

  readonly totalInstructors = computed(() => {
    const instructors = new Set(
      this.courseService.courses().map((c) => c.instructor.id)
    );
    return instructors.size;
  });

  ngOnInit(): void {
    void this.courseService.getAllCourses();
  }

  coursesByCategory(categoryId: string): Course[] {
    return this.courseService.courses().filter((c) => c.category.id === categoryId);
  }

}
