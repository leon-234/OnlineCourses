import {
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CourseLevel, CourseFilter } from '../../models';
import { CourseService } from '../../../core/services/course.service';
import { LevelPipe } from '../../pipes';

@Component({
  selector: 'app-course-filters',
  imports: [FormsModule, LevelPipe],
  templateUrl: "course-filters.html",
  styleUrl: "course-filters.css"
})
export class CourseFilters {
  private courseService = inject(CourseService);
  private destroyRef = inject(DestroyRef);

  readonly searchInput = signal<string>(this.courseService.filter().search ?? '');
  readonly filter = this.courseService.filter;
  readonly categories = this.courseService.categories;
  readonly filteredCount = this.courseService.filteredCount;

  readonly levels: Array<{ value: CourseLevel; color: string }> = [
    { value: 'beginner', color: '#10b981' },
    { value: 'intermediate', color: '#f59e0b' },
    { value: 'advanced', color: '#ef4444' },
  ];

  readonly sortValue = computed(() => {
    const f = this.filter();
    const by = f.sortBy ?? 'rating';
    const order = f.sortOrder ?? 'desc';
    return `${by}-${order}`;
  });

  readonly hasActiveFilters = computed(() => {
    const f = this.filter();
    return !!(f.categoryId || f.level || f.minPrice !== undefined || f.maxPrice !== undefined || f.search);
  });

  private searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);
    });
  }

  onSearchChange(value: string): void {
    this.searchInput.set(value);
    if (this.searchDebounceTimer) clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => {
      this.courseService.updateFilter({ search: value.trim() || undefined });
    }, 300);
  }

  toggleLevel(level: CourseLevel): void {
    const current = this.filter().level;
    this.courseService.updateFilter({ level: current === level ? undefined : level });
  }

  onSortChange(value: string): void {
    const [sortBy, sortOrder] = value.split('-') as [CourseFilter['sortBy'], 'asc' | 'desc'];
    this.courseService.updateFilter({ sortBy, sortOrder });
  }

  updateFilter(patch: Partial<CourseFilter>): void {
    this.courseService.updateFilter(patch);
  }

  resetFilters(): void {
    this.courseService.resetFilter();
    this.searchInput.set('');
  }
}
