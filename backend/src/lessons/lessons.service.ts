import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class LessonsService {
  private readonly jsonServerUrl = 'http://localhost:3001';

  async findAll(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/lessons`);
    return response.json();
  }

  async findOne(id: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/lessons/${id}`);
    if (!response.ok) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }
    return response.json();
  }

  async findByModuleId(moduleId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/lessons?moduleId=${moduleId}`);
    return response.json();
  }

  async create(lesson: any): Promise<any> {
    const newLesson = {
      ...lesson,
      id: `les-${Date.now()}`,
    };

    const response = await fetch(`${this.jsonServerUrl}/lessons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLesson),
    });

    return response.json();
  }

  async update(id: string, patch: any): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/lessons/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }

    return response.json();
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${this.jsonServerUrl}/lessons/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }
  }
}
