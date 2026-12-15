import { Pipe, PipeTransform } from '@angular/core';
import { CourseLevel } from '../models';

@Pipe({
  name: 'level',
})
export class LevelPipe implements PipeTransform {
  private readonly labels: Record<CourseLevel, string> = {
    beginner: 'Начальный',
    intermediate: 'Средний',
    advanced: 'Продвинутый',
  };

  private readonly colors: Record<CourseLevel, string> = {
    beginner: '#10b981',
    intermediate: '#f59e0b',
    advanced: '#ef4444',
  };

  transform(level: CourseLevel, format: 'label' | 'color' = 'label'): string {
    return format === 'color' ? this.colors[level] : this.labels[level];
  }
}
