import { Injectable, signal, computed, effect } from '@angular/core';
import type { CartItem, VentaRequest, VentaResponse } from './cart.types';

const STORAGE_KEY = 'dasha_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  #items = signal<CartItem[]>([]);
  items = this.#items.asReadonly();

  subtotal = computed(() => this.#items().reduce((s, i) => s + i.precio * i.cantidad, 0));
  igv = computed(() => this.subtotal() * 0.18);
  total = computed(() => this.subtotal() + this.igv());
  itemCount = computed(() => this.#items().reduce((s, i) => s + i.cantidad, 0));

  constructor() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { this.#items.set(JSON.parse(stored)); } catch { /* ignore */ }
    }
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this.#items())));
  }

  addItem(producto: { id: number; codigo: string; nombre: string; precio: number; stock: number; imagen?: string }, cantidad = 1) {
    this.#items.update((items) => {
      const existente = items.find((i) => i.id === producto.id);
      if (existente) {
        const nuevaCant = existente.cantidad + cantidad;
        if (nuevaCant > producto.stock) return items;
        return items.map((i) => (i.id === producto.id ? { ...i, cantidad: nuevaCant } : i));
      }
      if (cantidad > producto.stock) return items;
      return [...items, { ...producto, cantidad }];
    });
  }

  updateCantidad(id: number, cantidad: number) {
    if (cantidad < 1) return this.removeItem(id);
    this.#items.update((items) =>
      items.map((i) => (i.id === id ? { ...i, cantidad: Math.min(cantidad, i.stock) } : i))
    );
  }

  removeItem(id: number) {
    this.#items.update((items) => items.filter((i) => i.id !== id));
  }

  clear() {
    this.#items.set([]);
  }

  toVentaRequest(empresaId: number, tipoPago: 'efectivo' | 'tarjeta' | 'yape' | 'plin' = 'efectivo'): VentaRequest {
    return {
      items: this.#items().map((i) => ({ producto_id: i.id, cantidad: i.cantidad, precio: i.precio })),
      tipo_pago: tipoPago,
      empresa_id: empresaId,
    };
  }
}
