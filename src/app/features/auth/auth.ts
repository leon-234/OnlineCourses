import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserRole } from '../../shared/models';

type AuthTab = 'login' | 'register';

// Кастомный валидатор для проверки совпадения паролей
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (!password || !confirmPassword) return null;

  if (password.value !== confirmPassword.value) {
    confirmPassword.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  }

  return null;
}

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule],
  templateUrl: "auth.html",
  styleUrl: "auth.css"
})
export class Auth {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);

  readonly activeTab = signal<AuthTab>('login');
  readonly loginError = signal<string | null>(null);
  readonly registerError = signal<string | null>(null);
  readonly isLoading = this.authService.isLoading;

  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  // ✅ ОБНОВЛЕНО: добавлено поле confirmPassword и кастомный валидатор
  readonly registerForm = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['student' as UserRole, Validators.required],
    },
    { validators: passwordMatchValidator }
  );

  switchTab(tab: AuthTab): void {
    this.activeTab.set(tab);
    this.loginError.set(null);
    this.registerError.set(null);
  }

  async onLogin(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.value;
    const success = await this.authService.login({
      email: email!,
      password: password!,
    });

    if (success) {
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
      await this.router.navigateByUrl(returnUrl);
    } else {
      this.loginError.set(
        'Неверный email или пароль. Проверьте данные и попробуйте снова.'
      );
    }
  }

  async onRegister(): Promise<void> {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, email, password, role } = this.registerForm.value;
    const success = await this.authService.register({
      name: name!,
      email: email!,
      password: password!,
      role: role as UserRole,
    });

    if (success) {
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
      await this.router.navigateByUrl(returnUrl);
    } else {
      this.registerError.set(
        'Пользователь с таким email уже существует. Попробуйте войти или используйте другой email.'
      );
    }
  }
}
