import { Component, input } from '@angular/core';
import { Lesson } from '../../models';
import { DurationPipe } from '../../pipes';

@Component({
  selector: 'app-lesson-content',
  imports: [DurationPipe],
  templateUrl: "lesson - content.html",
  styleUrl: "lesson - content.css"
})
export class LessonContent {
  readonly lesson = input.required<Lesson>();

  readonly typeLabel = (() => {
    const labels: Record<string, string> = {
      video: 'Видеоурок',
      text: 'Текстовый урок',
      quiz: 'Тест',
      assignment: 'Задание',
    };
    return () => labels[this.lesson().type];
  })();
}
