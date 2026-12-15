import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InstructorService } from '../../../core/services/instructor.service';
import { CourseService } from '../../../core/services/course.service';
import { Course } from '../../../shared/models';
import { PricePipe } from '../../../shared/pipes';

@Component({
  selector: 'app-instructor-dashboard',
  imports: [RouterLink, PricePipe],
  templateUrl: "instructor-dashboard.html",
  styleUrl: "instructor-dashboard.css"
})
export class InstructorDashboard {
  private readonly instructorService = inject(InstructorService);
  private readonly courseService = inject(CourseService);

  readonly myCourses = this.instructorService.myCourses;
  readonly myCoursesCount = this.instructorService.myCoursesCount;
  readonly publishedCoursesCount = this.instructorService.publishedCoursesCount;
  readonly draftCoursesCount = this.instructorService.draftCoursesCount;
  readonly totalStudents = this.instructorService.totalStudents;

  statusLabel(status: Course['status']): string {
    const labels: Record<Course['status'], string> = {
      draft: 'Черновик',
      published: 'Опубликован',
      archived: 'В архиве',
    };
    return labels[status];
  }

  async deleteCourse(course: Course): Promise<void> {
    if (!confirm(`Удалить курс «${course.title}»? Это действие необратимо.`)) return;
    await this.courseService.deleteCourse(course.id);
  }
}
