import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '@core/services/api.service';
import { map, tap } from 'rxjs';

export interface User {
  id: number;
  nombre: string;
  email: string;
  empresaId: number | null;
  rol: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  #api = inject(ApiService);
  #router = inject(Router);
  #user = signal<User | null>(null);

  user = this.#user.asReadonly();
  isAuthenticated = computed(() => this.#user() !== null);

  constructor() {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { this.#user.set(JSON.parse(stored)); } catch { this.logout(); }
    }
  }

  login(email: string, password: string) {
    return this.#api.post<LoginResponse>('auth/login', { email, password }).pipe(
      tap((res) => {
        const { token, user } = res;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        this.#user.set(user);
        this.#router.navigate(['/dashboard']);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.#user.set(null);
    this.#router.navigate(['/login']);
  }
}
