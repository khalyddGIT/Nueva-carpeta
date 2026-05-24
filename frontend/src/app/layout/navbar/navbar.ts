import { Component, inject } from '@angular/core';
import { AuthService } from '@features/auth/auth.service';
import { AuthStore } from '@features/auth/auth.store';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  template: `
    <header class="navbar bg-base-200 border-b border-base-300 px-4 h-16 gap-2">
      <div class="flex-1 flex items-center gap-4">
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium">Sucursal:</span>
          <span class="badge badge-primary badge-lg gap-2">
            <span [class]="'w-2 h-2 rounded-full ' + (store.isBotica() ? 'bg-success' : 'bg-info')"></span>
            {{ store.empresaActual().nombre }}
          </span>
        </div>
        <div class="badge badge-ghost badge-lg gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
            <line x1="8" y1="21" x2="16" y2="21"/>
            <line x1="12" y1="17" x2="12" y2="21"/>
          </svg>
          POS Activo
        </div>
      </div>

      <div class="flex-none flex items-center gap-3">
        <button (click)="authService.logout()" class="btn btn-ghost btn-sm gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Salir
        </button>
      </div>
    </header>
  `,
  styles: [`:host { display: contents; }`]
})
export class NavbarComponent {
  protected authService = inject(AuthService);
  protected store = inject(AuthStore);
}
