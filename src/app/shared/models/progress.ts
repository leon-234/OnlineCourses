export type LessonStatus = 'not_started' | 'in_progress' | 'completed';

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: LessonStatus;
  completedAt?: Date;
  watchedSeconds?: number;
}

export interface CourseProgress {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: Date;
  completedAt?: Date;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
  lastLessonId?: string;
}
