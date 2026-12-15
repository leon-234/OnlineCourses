import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  private readonly jsonServerUrl = 'http://localhost:3001';

  async findAll(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/courses`);
    const courses = await response.json();

    // Обогащаем каждый курс данными instructor и category
    return Promise.all(courses.map((course) => this.enrichCourse(course)));
  }

  async findOne(id: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/courses/${id}`);
    if (!response.ok) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }
    const course = await response.json();
    return this.enrichCourse(course);
  }

  async findByInstructor(instructorId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/courses?instructorId=${instructorId}`);
    const courses = await response.json();
    return Promise.all(courses.map((course) => this.enrichCourse(course)));
  }

  async create(createCourseDto: CreateCourseDto): Promise<any> {
    const course = {
      ...createCourseDto,
      id: `course-${Date.now()}`,
      studentsCount: 0,
      rating: 0,
      reviewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const response = await fetch(`${this.jsonServerUrl}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(course),
    });

    const created = await response.json();
    return this.enrichCourse(created);
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<any> {
    const course = {
      ...updateCourseDto,
      id,
      updatedAt: new Date().toISOString(),
    };

    const response = await fetch(`${this.jsonServerUrl}/courses/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(course),
    });

    if (!response.ok) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    const updated = await response.json();
    return this.enrichCourse(updated);
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${this.jsonServerUrl}/courses/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }
  }

  async getModules(courseId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/modules?courseId=${courseId}`);
    return response.json();
  }

  async getLessons(moduleId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/lessons?moduleId=${moduleId}`);
    return response.json();
  }

  // Вспомогательные методы для обогащения данных
  private async enrichCourse(course: any): Promise<any> {
    const [instructor, category] = await Promise.all([
      this.getInstructor(course.instructorId),
      this.getCategory(course.categoryId),
    ]);

    return {
      ...course,
      instructor,
      category,
    };
  }

  private async getInstructor(instructorId: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/users/${instructorId}`);
    if (!response.ok) {
      return { id: instructorId, name: 'Unknown', email: '' };
    }
    return response.json();
  }

  private async getCategory(categoryId: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/categories/${categoryId}`);
    if (!response.ok) {
      return { id: categoryId, name: 'Unknown', icon: '📚', slug: 'unknown' };
    }
    return response.json();
  }
}
