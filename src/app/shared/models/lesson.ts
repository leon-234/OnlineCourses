export type LessonType = 'video' | 'text' | 'quiz' | 'assignment';

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  description?: string;
  type: LessonType;
  order: number;
  duration: number; // в минутах
  videoUrl?: string;
  content?: string;
  isFree?: boolean;
}
