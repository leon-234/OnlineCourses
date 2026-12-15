import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { User, UserRole } from '../../../shared/models';
import {DatePipe} from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-users',
  imports: [DatePipe, FormsModule],
  templateUrl: 'admin-users.html',
  styleUrl: 'admin-users.css',
})
export class AdminUsers {
  private readonly userService = inject(UserService);
  private readonly authService = inject(AuthService);

  readonly roleFilter = signal<string>('');

  readonly currentUserId = signal<string | null>(this.authService.currentUser()?.id ?? null);

  readonly filteredUsers = computed(() => {
    const users = this.userService.users();
    const filter = this.roleFilter();
    if (!filter) return users;
    return users.filter((u) => u.role === filter);
  });

  onRoleFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.roleFilter.set(value);
  }

  async onRoleChange(userId: string, newRole: string, previousRole: string): Promise<void> {
    const user = this.userService.getUserById(userId);
    if (!user) return;

    // Преобразуем строку в UserRole
    const role = newRole as UserRole;

    const confirmMsg = `Изменить роль пользователя "${user.name}" на "${this.roleLabel(role)}"?`;
    const confirmed = confirm(confirmMsg);
    console.log('Confirm result:', confirmed); // для отладки

    if (!confirmed) {
      // Возвращаем select к предыдущему значению
      return;
    }

    await this.userService.changeRole(userId, role);

    // Если меняли роль себе — предложить перезайти
    const currentUserId = this.authService.currentUser()?.id;
    if (currentUserId === userId) {
      alert('Ваша роль изменена. Пожалуйста, перезайдите в систему.');
      this.authService.logout();
    }
  }

  private roleLabel(role: UserRole): string {
    const labels: Record<UserRole, string> = {
      student: 'Студент',
      instructor: 'Преподаватель',
      admin: 'Администратор',
    };
    return labels[role] ?? role;
  }

  async deleteUser(user: User): Promise<void> {
    if (!confirm(`Удалить пользователя «${user.name}»? Это действие необратимо.`)) return;
    await this.userService.deleteUser(user.id);
  }
}
