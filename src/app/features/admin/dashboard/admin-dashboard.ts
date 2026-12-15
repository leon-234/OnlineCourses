import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { UserService } from '../../../core/services/user.service';
import { EnrollmentService } from '../../../core/services/enrollment.service';
import { PricePipe } from '../../../shared/pipes';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, PricePipe],
  templateUrl: "admin-dashboard.html" ,
  styleUrl: "admin-dashboard.css",
})
export class AdminDashboard {
  private readonly courseService = inject(CourseService);
  private readonly userService = inject(UserService);
  private readonly enrollmentService = inject(EnrollmentService);

  readonly totalUsers = this.userService.totalUsers;
  readonly totalCourses = this.courseService.totalCourses;

  readonly totalStudents = computed(
    () => this.userService.usersByRole().students.length
  );

  readonly totalInstructors = computed(
    () => this.userService.usersByRole().instructors.length
  );

  readonly publishedCourses = computed(
    () => this.courseService.courses().filter((c) => c.status === 'published').length
  );

  readonly totalRevenue = computed(() => {
    const enrollments = this.enrollmentService.enrollments();
    const courses = this.courseService.courses();

    return enrollments.reduce((sum, enrollment) => {
      const course = courses.find((c) => c.id === enrollment.courseId);
      return sum + (course?.price ?? 0);
    }, 0);
  });

  readonly recentCourses = computed(() => {
    return [...this.courseService.courses()]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateB - dateA;
      })
      .slice(0, 5);
  });
}
