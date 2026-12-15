import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User, UserRole } from '../../shared/models';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly apiUrl = environment.apiUrl;

  private usersSignal = signal<User[]>([]);
  private isLoadingSignal = signal<boolean>(false);

  readonly users = this.usersSignal.asReadonly();
  readonly isLoading = this.isLoadingSignal.asReadonly();

  readonly usersByRole = computed(() => {
    const users = this.usersSignal();
    return {
      students: users.filter((u) => u.role === 'student'),
      instructors: users.filter((u) => u.role === 'instructor'),
      admins: users.filter((u) => u.role === 'admin'),
    };
  });

  readonly totalUsers = computed(() => this.usersSignal().length);

  constructor() {
    this.loadUsers();
  }

  async loadUsers(): Promise<void> {
    this.isLoadingSignal.set(true);
    try {
      const users = await firstValueFrom(
        this.http.get<User[]>(`${this.apiUrl}/users`)
      );
      this.usersSignal.set(users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async changeRole(userId: string, newRole: UserRole): Promise<void> {
    this.isLoadingSignal.set(true);
    try {
      await firstValueFrom(
        this.http.patch(`${this.apiUrl}/users/${userId}`, { role: newRole })
      );

      // Обновляем локальный список пользователей
      this.usersSignal.update((list) =>
        list.map((u) =>
          u.id === userId ? { ...u, role: newRole, updatedAt: new Date() } : u
        )
      );

      // ✅ НОВОЕ: если меняется роль текущего пользователя — обновляем его сессию
      const currentUserId = this.authService.currentUser()?.id;
      if (currentUserId === userId) {
        await this.authService.refreshCurrentUser();
      }
    } catch (error) {
      console.error('Error changing role:', error);
    } finally {
      this.isLoadingSignal.set(false);
    }
  }


  async deleteUser(userId: string): Promise<boolean> {
    this.isLoadingSignal.set(true);
    try {
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/users/${userId}`)
      );
      this.usersSignal.update((list) => list.filter((u) => u.id !== userId));
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  getUserById(id: string): User | undefined {
    return this.usersSignal().find((u) => u.id === id);
  }
}
