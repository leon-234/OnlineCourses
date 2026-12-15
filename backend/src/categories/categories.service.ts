import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class CategoriesService {
  private readonly jsonServerUrl = 'http://localhost:3001';

  async findAll(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/categories`);
    return response.json();
  }

  async findOne(id: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/categories/${id}`);
    if (!response.ok) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return response.json();
  }

  async create(category: any): Promise<any> {
    // Проверяем уникальность slug
    const existing = await this.findAll();
    if (existing.some((c) => c.slug === category.slug)) {
      throw new NotFoundException('Category with this slug already exists');
    }

    const newCategory = {
      ...category,
      id: `cat-${Date.now()}`,
    };

    const response = await fetch(`${this.jsonServerUrl}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCategory),
    });

    return response.json();
  }

  async update(id: string, patch: any): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/categories/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return response.json();
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${this.jsonServerUrl}/categories/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
  }
}
