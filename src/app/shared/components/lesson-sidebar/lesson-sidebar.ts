import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lesson, LessonType, Module } from '../../models';
import { DurationPipe, PluralPipe } from '../../pipes';

@Component({
  selector: 'app-lesson-sidebar',
  standalone: true,
  imports: [RouterLink, DurationPipe, PluralPipe],
  templateUrl: "lesson-sidebar.html",
  styleUrl: "lesson-sidebar.css"
})
export class LessonSidebar {
  readonly courseId = input.required<string>();
  readonly courseTitle = input.required<string>();
  readonly modules = input<Module[]>([]);
  readonly lessonsByModule = input<Record<string, Lesson[]>>({});
  readonly currentLessonId = input.required<string>();
  readonly completedLessonIds = input<Set<string>>(new Set());

  readonly totalLessons = computed(() =>
    Object.values(this.lessonsByModule()).reduce(
      (acc, lessons) => acc + lessons.length,
      0
    )
  );

  readonly completedLessons = computed(() => this.completedLessonIds().size);

  private readonly icons: Record<LessonType, string> = {
    video: '🎬',
    text: '📄',
    quiz: '❓',
    assignment: '📝',
  };

  lessonsFor(moduleId: string): Lesson[] {
    return this.lessonsByModule()[moduleId] ?? [];
  }

  lessonIcon(type: LessonType): string {
    return this.icons[type];
  }

  isCompleted(lessonId: string): boolean {
    return this.completedLessonIds().has(lessonId);
  }
}
