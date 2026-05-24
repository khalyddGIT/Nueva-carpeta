import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '@features/auth/auth.store';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside [class.w-64]="!store.sidebarCollapsed()" [class.w-20]="store.sidebarCollapsed()"
      class="bg-base-300 h-full transition-all duration-300 flex flex-col border-r border-base-200">
      <div class="p-4 border-b border-base-200 flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-content font-bold text-lg shrink-0">D</div>
        @if (!store.sidebarCollapsed()) {
          <div>
            <div class="font-bold text-sm">Dasha</div>
            <div class="text-xs text-base-content/60">Comercial S.A.C.</div>
          </div>
        }
      </div>

      <nav class="flex-1 p-2 space-y-1 overflow-y-auto">
        @for (item of navItems; track item.route) {
          <a [routerLink]="[item.route]"
            routerLinkActive="menu-active"
            [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
            class="menu-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-base-200">
            <span class="shrink-0 [&>svg]:w-5 [&>svg]:h-5" [innerHTML]="item.icon"></span>
            @if (!store.sidebarCollapsed()) {
              <span>{{ item.label }}</span>
            }
          </a>
        }
      </nav>

      <div class="p-2 border-t border-base-200">
        <button (click)="store.toggleSidebar()"
          class="btn btn-ghost btn-sm w-full justify-start gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
          @if (!store.sidebarCollapsed()) { <span>Colapsar</span> }
        </button>
      </div>
    </aside>
  `,
  styles: [`
    :host { display: contents; }
    .menu-active { background-color: oklch(var(--p) / 0.15); color: oklch(var(--p)); font-weight: 600; }
    .menu-item { text-decoration: none; color: inherit; }
  `]
})
export class SidebarComponent {
  protected store = inject(AuthStore);
  protected navItems: NavItem[] = [
    {
      label: 'Dashboard', route: '/dashboard', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`
    },
    {
      label: 'Ventas (POS)', route: '/ventas', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>`
    },
    {
      label: 'Productos', route: '/productos', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`
    },
    {
      label: 'Validaciones', route: '/validaciones', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`
    },
    {
      label: 'Configuración', route: '/configuracion', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`
    },
  ];
}
