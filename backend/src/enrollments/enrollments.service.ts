import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class EnrollmentsService {
  private readonly jsonServerUrl = 'http://localhost:3001';

  async findAll(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/enrollments`);
    return response.json();
  }

  async findOne(id: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/enrollments/${id}`);
    if (!response.ok) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }
    return response.json();
  }

  async findByUserId(userId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/enrollments?userId=${userId}`);
    return response.json();
  }

  async create(enrollment: any): Promise<any> {
    const newEnrollment = {
      ...enrollment,
      id: `enr-${Date.now()}`,
    };

    const response = await fetch(`${this.jsonServerUrl}/enrollments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEnrollment),
    });

    return response.json();
  }

  async update(id: string, patch: any): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/enrollments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }

    return response.json();
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${this.jsonServerUrl}/enrollments/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new NotFoundException(`Enrollment with ID ${id} not found`);
    }
  }
}
