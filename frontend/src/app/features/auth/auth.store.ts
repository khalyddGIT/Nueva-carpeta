import { Injectable, signal, computed } from '@angular/core';

export interface Empresa {
  id: number;
  nombre: string;
  tipo: 'botica' | 'tienda';
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
  #empresaActual = signal<Empresa>({ id: 1, nombre: 'Botica Dasha', tipo: 'botica' });
  #sidebarCollapsed = signal(false);

  empresaActual = this.#empresaActual.asReadonly();
  sidebarCollapsed = this.#sidebarCollapsed.asReadonly();
  isBotica = computed(() => this.#empresaActual().tipo === 'botica');

  toggleEmpresa() {
    this.#empresaActual.update((e) =>
      e.tipo === 'botica'
        ? { id: 2, nombre: 'Tienda Dasha', tipo: 'tienda' }
        : { id: 1, nombre: 'Botica Dasha', tipo: 'botica' }
    );
  }

  toggleSidebar() {
    this.#sidebarCollapsed.update((v) => !v);
  }
}
