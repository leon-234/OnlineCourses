import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { User, UserRole } from '../../../shared/models';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-admin-users',
  imports: [DatePipe],
  templateUrl: "admin-users.html",
  styleUrl:  "admin-users.css"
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

  async onRoleChange(user: User, event: Event): Promise<void> {
    const newRole = (event.target as HTMLSelectElement).value as UserRole;
    await this.userService.changeRole(user.id, newRole);
  }

  async deleteUser(user: User): Promise<void> {
    if (!confirm(`Удалить пользователя «${user.name}»? Это действие необратимо.`)) return;
    await this.userService.deleteUser(user.id);
  }
}
