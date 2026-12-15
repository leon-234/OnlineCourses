import { Category } from './category';
import { User } from './user';

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';
export type CourseStatus = 'draft' | 'published' | 'archived';

export interface Course {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  thumbnail?: string;
  instructor: User;
  category: Category;
  level: CourseLevel;
  status: CourseStatus;
  price: number;
  currency: string;
  duration: number; // в минутах
  lessonsCount: number;
  studentsCount: number;
  rating: number;
  reviewsCount: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseFilter {
  categoryId?: string;
  level?: CourseLevel;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'rating' | 'price' | 'date' | 'students';
  sortOrder?: 'asc' | 'desc';
}
