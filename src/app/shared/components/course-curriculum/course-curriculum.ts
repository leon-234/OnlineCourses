import { Component, computed, effect, input, signal } from '@angular/core';
import { Lesson, LessonType, Module } from '../../models';
import { DurationPipe, PluralPipe } from '../../pipes';

@Component({
  selector: 'app-course-curriculum',
  imports: [DurationPipe, PluralPipe],
  templateUrl: "course-curriculum.html",
  styleUrl: "course-curriculum.css"
})
export class CourseCurriculum {
  readonly modules = input<Module[]>([]);
  readonly lessonsByModule = input<Record<string, Lesson[]>>({});
  readonly isEnrolled = input<boolean>(false);

  private readonly expandedIds = signal<Set<string>>(new Set());

  readonly totalLessons = computed(() =>
    Object.values(this.lessonsByModule()).reduce(
      (acc, lessons) => acc + lessons.length,
      0
    )
  );

  readonly totalDuration = computed(() =>
    this.modules().reduce((acc, m) => acc + m.duration, 0)
  );

  private readonly icons: Record<LessonType, string> = {
    video: '🎬',
    text: '📄',
    quiz: '❓',
    assignment: '📝',
  };

  constructor() {
    // Первый модуль раскрыт по умолчанию
    effect(() => {
      const first = this.modules()[0];
      this.expandedIds.set(first ? new Set([first.id]) : new Set());
    });
  }

  isExpanded(moduleId: string): boolean {
    return this.expandedIds().has(moduleId);
  }

  toggle(moduleId: string): void {
    this.expandedIds.update((current) => {
      const next = new Set(current);
      next.has(moduleId) ? next.delete(moduleId) : next.add(moduleId);
      return next;
    });
  }

  lessonsFor(moduleId: string): Lesson[] {
    return this.lessonsByModule()[moduleId] ?? [];
  }

  lessonIcon(type: LessonType): string {
    return this.icons[type];
  }
}
