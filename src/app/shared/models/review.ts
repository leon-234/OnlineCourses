import { User } from './user';

export interface Review {
  id: string;
  courseId: string;
  user: User;
  rating: number; // 1-5
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewCreate {
  courseId: string;
  rating: number;
  comment: string;
}
