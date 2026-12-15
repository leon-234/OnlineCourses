import { Component, computed, inject, signal, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, FormsModule],
  templateUrl: 'header.html',
  styleUrl: 'header.css',
})
export class Header {
  private readonly authService = inject(AuthService);
  private readonly enrollmentService = inject(EnrollmentService);
  private readonly router = inject(Router);

  // Состояния
  readonly isDropdownOpen = signal<boolean>(false);
  readonly isMobileMenuOpen = signal<boolean>(false);

  // Поиск
  searchQuery = '';
  mobileSearchQuery = '';

  // Сервисы
  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly userName = this.authService.userName;
  readonly userRole = this.authService.userRole;
  readonly isAdmin = this.authService.isAdmin;
  readonly isInstructor = this.authService.isInstructor;
  readonly enrolledCount = this.enrollmentService.visibleEnrolledCount;

  // Вычисляемые
  readonly userAvatar = computed(
    () => this.authService.currentUser()?.avatar ?? 'https://i.pravatar.cc/150?u=default',
  );

  readonly userEmail = computed(() => this.authService.currentUser()?.email ?? '');

  readonly roleLabel = computed(() => {
    const role = this.userRole();
    if (!role) return '';
    const labels: Record<string, string> = {
      student: 'Студент',
      instructor: 'Преподаватель',
      admin: 'Администратор',
    };
    return labels[role] ?? role;
  });

  // Закрытие dropdown при клике вне его
  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.header__dropdown')) {
      this.isDropdownOpen.set(false);
    }
  }

  // Закрытие мобильного меню при ресайзе на desktop
  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 768 && this.isMobileMenuOpen()) {
      this.isMobileMenuOpen.set(false);
    }
  }

  // Закрытие по ESC
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isDropdownOpen.set(false);
    this.isMobileMenuOpen.set(false);
  }

  // Dropdown
  toggleDropdown(): void {
    this.isDropdownOpen.update((v) => !v);
  }

  closeDropdown(): void {
    this.isDropdownOpen.set(false);
  }

  // Мобильное меню
  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  // Поиск
  onSearch(): void {
    const query = this.searchQuery.trim();
    if (query) {
      this.router.navigate(['/courses'], {
        queryParams: { search: query },
      });
      this.searchQuery = '';
    }
  }

  onMobileSearch(): void {
    const query = this.mobileSearchQuery.trim();
    if (query) {
      this.router.navigate(['/courses'], {
        queryParams: { search: query },
      });
      this.mobileSearchQuery = '';
      this.closeMobileMenu();
    }
  }

  // Уведомления (placeholder)
  onNotifications(): void {
    alert(
      '🔔 У вас 3 новых уведомления:\n\n• Новый урок в курсе «Angular»\n• Преподаватель ответил на вопрос\n• Скидка 20% на курс «React»',
    );
  }

  // Выход
  onLogout(): void {
    this.closeDropdown();
    this.closeMobileMenu();
    this.authService.logout();
  }
}
