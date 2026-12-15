import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Course } from '../../models';
import {
  LevelPipe,
  PricePipe,
  DurationPipe,
  RatingPipe,
} from '../../pipes';

@Component({
  selector: 'app-course-card',
  imports: [
    RouterLink,
    LevelPipe,
    PricePipe,
    DurationPipe,
    RatingPipe,
  ],
  templateUrl: "course-card.html",
  styleUrl: "course-card.css"
})
export class CourseCard {
  readonly course = input.required<Course>();
  readonly showInstructor = input<boolean>(true);
}
