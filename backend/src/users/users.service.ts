import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  private readonly jsonServerUrl = 'http://localhost:3001';

  async findAll(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/users`);
    return response.json();
  }

  async findOne(id: string): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/users/${id}`);
    if (!response.ok) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return response.json();
  }

  async findByEmail(email: string): Promise<any | null> {
    const response = await fetch(`${this.jsonServerUrl}/users?email=${email}`);
    const users = await response.json();
    return users[0] || null;
  }

  async create(createUserDto: CreateUserDto): Promise<any> {
    const user = {
      ...createUserDto,
      id: `user-${Date.now()}`,
      avatar: `https://i.pravatar.cc/150?u=${createUserDto.email}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const response = await fetch(`${this.jsonServerUrl}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });

    return response.json();
  }

  async update(id: string, patch: any): Promise<any> {
    const response = await fetch(`${this.jsonServerUrl}/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });

    if (!response.ok) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return response.json();
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${this.jsonServerUrl}/users/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
  }

  async getEnrollments(userId: string): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/enrollments?userId=${userId}`);
    return response.json();
  }

  async getCategories(): Promise<any[]> {
    const response = await fetch(`${this.jsonServerUrl}/categories`);
    return response.json();
  }
}
