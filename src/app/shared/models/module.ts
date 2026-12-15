export interface Module {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  order: number;
  lessonsCount: number;
  duration: number; // в минутах
}
