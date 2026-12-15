import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    // Пользователь авторизован, разрешаем доступ
    return true;
  }

  // Пользователь не авторизован, перенаправляем на страницу входа.
  // Сохраняем текущий URL, чтобы вернуть пользователя сюда после успешного входа
  const returnUrl = state.url;

  return router.parseUrl(`/auth?returnUrl=${encodeURIComponent(returnUrl)}`);
};
