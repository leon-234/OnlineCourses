import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class ModulesService {
  private readonly jsonServerUrl = 'http://localhost:3001';

  async findAll(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/modules`);
    return response.json();
  }

  async findOne(id: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/modules/${id}`);
    if (!response.ok) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }
    return response.json();
  }

  async findByCourseId(courseId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/modules?courseId=${courseId}`);
    return response.json();
  }

  async create(module: any): Promise<any> {
    const newModule = {
      ...module,
      id: `mod-${Date.now()}`,
    };

    const response = await fetch(`${this.jsonServerUrl}/modules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newModule),
    });

    return response.json();
  }

  async update(id: string, patch: any): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/modules/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }

    return response.json();
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${this.jsonServerUrl}/modules/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }
  }
}
