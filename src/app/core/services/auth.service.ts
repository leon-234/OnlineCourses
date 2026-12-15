import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User, UserCredentials, UserRegistration, UserRole } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl; // '/api'

  private currentUserSignal = signal<User | null>(null);
  private isAuthenticatedSignal = signal<boolean>(false);
  private isLoadingSignal = signal<boolean>(false);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();
  readonly isLoading = this.isLoadingSignal.asReadonly();

  readonly userName = computed(() => this.currentUserSignal()?.name ?? 'Гость');
  readonly userRole = computed<UserRole | null>(() => this.currentUserSignal()?.role ?? null);
  readonly isAdmin = computed(() => this.userRole() === 'admin');
  readonly isInstructor = computed(() => this.userRole() === 'instructor');

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    try {
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        const user = JSON.parse(stored);
        this.currentUserSignal.set(user);
        this.isAuthenticatedSignal.set(true);
      }
    } catch {
      localStorage.removeItem('currentUser');
    }
  }

  async refreshCurrentUser(): Promise<void> {
    const current = this.currentUserSignal();
    if (!current) return;

    try {
      const updated = await firstValueFrom(
        this.http.get<User>(`${this.apiUrl}/users/${current.id}`)
      );
      this.currentUserSignal.set(updated);
      localStorage.setItem('currentUser', JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to refresh current user:', error);
    }
  }

  async login(credentials: UserCredentials): Promise<boolean> {
    this.isLoadingSignal.set(true);
    try {
      // Используем наш эндпоинт авторизации
      const user = await firstValueFrom(
        this.http.post<User>(`${this.apiUrl}/auth/login`, credentials)
      );
      this.currentUserSignal.set(user);
      this.isAuthenticatedSignal.set(true);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return true;
    } catch {
      return false;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  async register(data: UserRegistration): Promise<boolean> {
    this.isLoadingSignal.set(true);
    try {
      // Используем эндпоинт из README: POST /users
      const user = await firstValueFrom(
        this.http.post<User>(`${this.apiUrl}/users`, data)
      );
      this.currentUserSignal.set(user);
      this.isAuthenticatedSignal.set(true);
      localStorage.setItem('currentUser', JSON.stringify(user));
      return true;
    } catch {
      return false;
    } finally {
      this.isLoadingSignal.set(false);
    }
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.isAuthenticatedSignal.set(false);
    localStorage.removeItem('currentUser');
    this.router.navigate(['/']);
  }
}
