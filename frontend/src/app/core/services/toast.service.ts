import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  #toasts = signal<Toast[]>([]);
  toasts = this.#toasts.asReadonly();
  #nextId = 0;

  #add(message: string, type: Toast['type']) {
    const id = ++this.#nextId;
    this.#toasts.update((t) => [...t, { id, message, type }]);
    setTimeout(() => this.remove(id), 4000);
  }

  success(message: string) { this.#add(message, 'success'); }
  error(message: string) { this.#add(message, 'error'); }
  warning(message: string) { this.#add(message, 'warning'); }
  info(message: string) { this.#add(message, 'info'); }

  remove(id: number) {
    this.#toasts.update((t) => t.filter((x) => x.id !== id));
  }
}
