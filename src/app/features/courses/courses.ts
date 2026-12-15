import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { CourseCard } from '../../shared/components/course-card/course-card';
import { CourseFilters } from '../../shared/components/course-filters/course-filters';

@Component({
  selector: 'app-courses',
  imports: [CourseCard, CourseFilters],
  templateUrl: "courses.html",
  styleUrl: "courses.css"
})
export class Courses implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly filteredCourses = this.courseService.filteredCourses;
  readonly isLoading = this.courseService.isLoading;

  // ✅ ДОБАВЬТЕ ЭТОТ МЕТОД
  ngOnInit(): void {
    void this.courseService.getAllCourses();

    this.route.queryParams.subscribe((params) => {
      if (params['search']) {
        this.courseService.updateFilter({ search: params['search'] });
      }
    });
  }
}
