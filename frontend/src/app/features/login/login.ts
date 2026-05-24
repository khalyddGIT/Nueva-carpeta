import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@features/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-base-200">
      <div class="card w-96 bg-base-100 shadow-xl">
        <div class="card-body">
          <div class="text-center mb-4">
            <div class="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-primary-content font-bold text-2xl mx-auto mb-3">D</div>
            <h2 class="card-title justify-center text-xl">Dasha Comercial</h2>
            <p class="text-sm text-base-content/60">Inicia sesión para continuar</p>
          </div>

          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <label class="form-control">
              <span class="label-text">Correo electrónico</span>
              <input type="email" [(ngModel)]="email" name="email" required
                class="input input-bordered w-full" placeholder="admin@dasha.com" />
            </label>

            <label class="form-control">
              <span class="label-text">Contraseña</span>
              <input type="password" [(ngModel)]="password" name="password" required
                class="input input-bordered w-full" placeholder="••••••••" />
            </label>

            @if (error()) {
              <div class="alert alert-error text-sm">{{ error() }}</div>
            }

            <button type="submit" class="btn btn-primary w-full" [disabled]="loading()">
              @if (loading()) {
                <span class="loading loading-spinner loading-sm"></span>
              }
              Ingresar
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export default class LoginComponent {
  #auth = inject(AuthService);
  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  onSubmit() {
    if (!this.email || !this.password) return;
    this.loading.set(true);
    this.error.set('');
    this.#auth.login(this.email, this.password).subscribe({
      error: (err) => {
        this.error.set(err.error?.message || 'Credenciales inválidas');
        this.loading.set(false);
      }
    });
  }
}
