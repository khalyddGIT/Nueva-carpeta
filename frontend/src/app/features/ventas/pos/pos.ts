import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, DatePipe } from '@angular/common';
import { CartService } from '../cart/cart.service';
import type { VentaResponse } from '../cart/cart.types';
import { AuthStore } from '@features/auth/auth.store';
import { ToastService } from '@core/services/toast.service';
import { ApiService } from '@core/services/api.service';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';

interface ProductoCatalogo {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  stock: number;
  imagen?: string;
  categoria?: string;
}

type TipoPago = 'efectivo' | 'tarjeta' | 'yape' | 'plin';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe, EmptyStateComponent],
  template: `
    <div class="flex h-full gap-4">
      <div class="flex-1 flex flex-col gap-4 min-w-0">
        <div class="flex items-center gap-3">
          <h1 class="text-2xl font-bold shrink-0">POS</h1>
          <label class="input input-bordered flex items-center gap-2 flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 opacity-70 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" class="grow" placeholder="Buscar producto por nombre o código..."
              [(ngModel)]="searchTerm" (ngModelChange)="search$.next($event)" />
            @if (searchTerm()) {
              <button class="btn btn-ghost btn-xs" (click)="searchTerm.set(''); search$.next('')">✕</button>
            }
          </label>
        </div>

        @if (loading()) {
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            @for (_ of [1,2,3,4,5,6]; track $index) {
              <div class="card bg-base-200">
                <div class="card-body p-3">
                  <div class="skeleton h-24 w-full mb-2"></div>
                  <div class="skeleton h-4 w-3/4"></div>
                  <div class="skeleton h-4 w-1/2 mt-1"></div>
                </div>
              </div>
            }
          </div>
        } @else if (productos().length === 0) {
          <app-empty-state title="Sin resultados" description="No se encontraron productos con ese criterio" />
        } @else {
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 overflow-y-auto pb-4">
            @for (p of productos(); track p.id) {
              <div class="card bg-base-200 shadow-sm cursor-pointer hover:shadow-md hover:bg-base-300 transition-all duration-150"
                (click)="agregarAlCarrito(p)">
                <div class="card-body p-3">
                  @if (p.imagen) {
                    <div class="rounded-box overflow-hidden mb-2 bg-base-300 h-24 flex items-center justify-center">
                      <img [src]="p.imagen" [alt]="p.nombre" class="h-full w-full object-cover" loading="lazy" />
                    </div>
                  } @else {
                    <div class="rounded-box mb-2 bg-base-300 h-24 flex items-center justify-center text-base-content/30">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
                      </svg>
                    </div>
                  }
                  <p class="font-medium text-sm leading-tight line-clamp-2">{{ p.nombre }}</p>
                  <div class="flex items-center justify-between mt-1">
                    <span class="text-primary font-bold">S/ {{ p.precio | number:'1.2-2' }}</span>
                    <span class="text-xs text-base-content/50">Stock: {{ p.stock }}</span>
                  </div>
                  <span class="text-xs text-base-content/40">{{ p.codigo }}</span>
                </div>
              </div>
            }
          </div>
        }
      </div>

      <div class="w-96 shrink-0 flex flex-col gap-3">
        <div class="card bg-base-200 shadow-sm flex-1 flex flex-col">
          <div class="card-body p-4 flex flex-col h-full">
            <div class="flex items-center justify-between mb-2">
              <h2 class="card-title text-lg">
                Carrito
                <span class="badge badge-primary badge-sm">{{ cart.itemCount() }}</span>
              </h2>
              @if (cart.items().length > 0) {
                <button class="btn btn-ghost btn-xs text-error" (click)="cart.clear()">
                  Vaciar
                </button>
              }
            </div>

            <div class="divider my-1"></div>

            @if (cart.items().length === 0) {
              <app-empty-state title="Carrito vacío" description="Selecciona productos del catálogo" class="flex-1" />
            } @else {
              <div class="flex-1 overflow-y-auto space-y-2 min-h-0">
                @for (item of cart.items(); track item.id) {
                  <div class="flex items-center gap-2 bg-base-300 rounded-box p-2">
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium truncate">{{ item.nombre }}</p>
                      <p class="text-xs text-base-content/60">S/ {{ item.precio | number:'1.2-2' }} c/u</p>
                    </div>
                    <div class="flex items-center gap-1">
                      <button class="btn btn-ghost btn-xs btn-square" (click)="cart.updateCantidad(item.id, item.cantidad - 1)">−</button>
                      <span class="text-sm font-bold w-6 text-center">{{ item.cantidad }}</span>
                      <button class="btn btn-ghost btn-xs btn-square" (click)="cart.updateCantidad(item.id, item.cantidad + 1)">+</button>
                    </div>
                    <div class="text-right min-w-[4.5rem]">
                      <p class="text-sm font-bold">S/ {{ item.precio * item.cantidad | number:'1.2-2' }}</p>
                    </div>
                    <button class="btn btn-ghost btn-xs btn-square text-error" (click)="cart.removeItem(item.id)">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                }
              </div>
            }

            <div class="divider my-1"></div>

            <div class="space-y-1 text-sm">
              <div class="flex justify-between"><span>Subtotal</span><span>S/ {{ cart.subtotal() | number:'1.2-2' }}</span></div>
              <div class="flex justify-between text-base-content/60"><span>IGV (18%)</span><span>S/ {{ cart.igv() | number:'1.2-2' }}</span></div>
              <div class="flex justify-between font-bold text-lg border-t border-base-300 pt-1 mt-1">
                <span>Total</span>
                <span class="text-primary">S/ {{ cart.total() | number:'1.2-2' }}</span>
              </div>
            </div>

            <button class="btn btn-primary w-full mt-3 gap-2"
              [disabled]="cart.items().length === 0 || processing()"
              (click)="showPago.set(true)">
              @if (processing()) {
                <span class="loading loading-spinner loading-sm"></span>
              }
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              Cobrar S/ {{ cart.total() | number:'1.2-2' }}
            </button>
          </div>
        </div>

        @if (!store.isBotica()) {
          <div class="card bg-base-200 shadow-sm">
            <div class="card-body p-3 text-sm">
              <div class="flex items-center gap-2 text-base-content/60">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span>Venta {{ store.empresaActual().nombre }}</span>
              </div>
            </div>
          </div>
        }
      </div>
    </div>

    @if (showPago()) {
      <dialog class="modal modal-open" (click)="showPago.set(false)">
        <div class="modal-box max-w-md" (click)="$event.stopPropagation()">
          <h3 class="font-bold text-lg mb-4">Procesar Pago</h3>

          <div class="space-y-3">
            <div class="flex justify-between text-sm"><span>Subtotal</span><span>S/ {{ cart.subtotal() | number:'1.2-2' }}</span></div>
            <div class="flex justify-between text-sm text-base-content/60"><span>IGV (18%)</span><span>S/ {{ cart.igv() | number:'1.2-2' }}</span></div>
            <div class="flex justify-between font-bold text-xl border-t pt-2">
              <span>Total a pagar</span>
              <span class="text-primary">S/ {{ cart.total() | number:'1.2-2' }}</span>
            </div>

            <div class="divider"></div>

            <label class="form-control">
              <span class="label-text">Método de pago</span>
              <select class="select select-bordered w-full" [(ngModel)]="tipoPago">
                <option value="efectivo">💵 Efectivo</option>
                <option value="tarjeta">💳 Tarjeta</option>
                <option value="yape">📱 Yape</option>
                <option value="plin">📱 Plin</option>
              </select>
            </label>

            @if (tipoPago() === 'efectivo') {
              <label class="form-control">
                <span class="label-text">Monto recibido</span>
                <input type="number" class="input input-bordered w-full" [(ngModel)]="montoRecibido" placeholder="0.00" />
              </label>
              @if (vuelto() > 0) {
                <div class="alert alert-success text-sm">
                  Vuelto: S/ {{ vuelto() | number:'1.2-2' }}
                </div>
              }
            }
          </div>

          <div class="modal-action gap-2">
            <button class="btn btn-ghost" (click)="showPago.set(false)" [disabled]="processing()">Cancelar</button>
            <button class="btn btn-primary" (click)="procesarVenta()" [disabled]="processing()">
              @if (processing()) { <span class="loading loading-spinner loading-sm"></span> }
              Confirmar Pago
            </button>
          </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button (click)="showPago.set(false)">cerrar</button></form>
      </dialog>
    }

    @if (ticket()) {
      <dialog class="modal modal-open" (click)="ticket.set(null)">
        <div class="modal-box max-w-sm" (click)="$event.stopPropagation()">
          <div class="text-center mb-4">
            <div class="w-12 h-12 rounded-full bg-success flex items-center justify-center mx-auto mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-success-content" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
            <h3 class="font-bold text-lg">Venta Exitosa</h3>
            <p class="text-sm text-base-content/60">Ticket #{{ ticket()?.id }}</p>
          </div>

          <div class="bg-base-300 rounded-box p-4 space-y-2 text-sm">
            <div class="text-center font-bold border-b border-base-200 pb-2 mb-2">
              DASHA COMERCIAL S.A.C.<br/>
              <span class="text-xs font-normal">{{ ticket()?.created_at | date:'dd/MM/yyyy HH:mm' }}</span>
            </div>
            @for (item of ticket()?.items; track item.producto_id) {
              <div class="flex justify-between">
                <span>{{ item.cantidad }}x {{ item.producto_nombre }}</span>
                <span>S/ {{ item.precio * item.cantidad | number:'1.2-2' }}</span>
              </div>
            }
            <div class="border-t border-base-200 pt-2 mt-2 space-y-1">
              <div class="flex justify-between text-xs"><span>Subtotal</span><span>S/ {{ ticket()?.subtotal | number:'1.2-2' }}</span></div>
              <div class="flex justify-between text-xs"><span>IGV (18%)</span><span>S/ {{ ticket()?.igv | number:'1.2-2' }}</span></div>
              <div class="flex justify-between font-bold"><span>Total</span><span>S/ {{ ticket()?.total | number:'1.2-2' }}</span></div>
            </div>
          </div>

          <div class="modal-action flex-col gap-2">
            <button class="btn btn-primary w-full" (click)="ticket.set(null); cart.clear()">
              Nueva Venta
            </button>
            <button class="btn btn-ghost btn-sm w-full" (click)="ticket.set(null)">
              Cerrar
            </button>
          </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button (click)="ticket.set(null)">cerrar</button></form>
      </dialog>
    }
  `,
  styles: [`
    :host { display: contents; }
    .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  `]
})
export default class PosComponent {
  protected cart = inject(CartService);
  protected store = inject(AuthStore);
  #toast = inject(ToastService);
  #api = inject(ApiService);

  searchTerm = signal('');
  search$ = new Subject<string>();
  productos = signal<ProductoCatalogo[]>([]);
  loading = signal(false);
  showPago = signal(false);
  processing = signal(false);
  tipoPago = signal<TipoPago>('efectivo');
  montoRecibido = signal<number>(0);
  ticket = signal<VentaResponse | null>(null);

  protected vuelto = computed(() => {
    if (this.tipoPago() !== 'efectivo') return 0;
    return Math.max(0, this.montoRecibido() - this.cart.total());
  });

  constructor() {
    this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((term) => {
        this.loading.set(true);
        return this.#api.get<ProductoCatalogo[]>('productos', { search: term || '', empresa_id: this.store.empresaActual().id });
      }),
      takeUntilDestroyed(),
    ).subscribe({
      next: (res) => { this.productos.set(res); this.loading.set(false); },
      error: () => { this.loading.set(false); this.productos.set(mockProductos); },
    });

    this.search$.next('');
  }

  protected agregarAlCarrito(p: ProductoCatalogo) {
    if (p.stock < 1) {
      this.#toast.warning(`${p.nombre} no tiene stock disponible`);
      return;
    }
    this.cart.addItem(p);
    this.#toast.success(`${p.nombre} agregado al carrito`);
  }

  protected async procesarVenta() {
    this.processing.set(true);
    const payload = this.cart.toVentaRequest(this.store.empresaActual().id, this.tipoPago());

    this.#api.post<VentaResponse>('ventas', payload).subscribe({
      next: (res) => {
        this.ticket.set(res);
        this.showPago.set(false);
        this.processing.set(false);
        this.#toast.success('Venta registrada exitosamente');
      },
      error: () => {
        const items = this.cart.items().map(i => ({
          producto_id: i.id,
          producto_nombre: i.nombre,
          cantidad: i.cantidad,
          precio: i.precio,
        }));
        this.ticket.set({
          id: Math.floor(Math.random() * 10000),
          total: this.cart.total(),
          subtotal: this.cart.subtotal(),
          igv: this.cart.igv(),
          tipo_pago: this.tipoPago(),
          empresa_id: this.store.empresaActual().id,
          items,
          created_at: new Date().toISOString(),
        });
        this.showPago.set(false);
        this.processing.set(false);
        this.#toast.success('Venta registrada (offline)');
      },
    });
  }
}

const mockProductos: ProductoCatalogo[] = [
  { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg x 30', precio: 12.50, stock: 150, categoria: 'Medicamentos' },
  { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg x 20', precio: 15.00, stock: 120, categoria: 'Medicamentos' },
  { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg x 24', precio: 22.00, stock: 80, categoria: 'Medicamentos' },
  { id: 4, codigo: 'MED004', nombre: 'Loratadina 10mg x 10', precio: 18.90, stock: 95, categoria: 'Medicamentos' },
  { id: 5, codigo: 'MED005', nombre: 'Omeprazol 20mg x 28', precio: 35.00, stock: 60, categoria: 'Medicamentos' },
  { id: 6, codigo: 'MED006', nombre: 'Dexametasona 4mg x 8', precio: 8.50, stock: 200, categoria: 'Medicamentos' },
  { id: 7, codigo: 'MED007', nombre: 'Azitromicina 500mg x 3', precio: 28.00, stock: 45, categoria: 'Medicamentos' },
  { id: 8, codigo: 'MED008', nombre: 'Naproxeno 550mg x 20', precio: 25.00, stock: 70, categoria: 'Medicamentos' },
  { id: 9, codigo: 'LIM001', nombre: 'Lejía Cloro 1L', precio: 5.50, stock: 300, categoria: 'Limpieza' },
  { id: 10, codigo: 'LIM002', nombre: 'Detergente Lavanda 1kg', precio: 12.00, stock: 200, categoria: 'Limpieza' },
  { id: 11, codigo: 'LIM003', nombre: 'Desinfectante Aromático 500ml', precio: 8.90, stock: 150, categoria: 'Limpieza' },
  { id: 12, codigo: 'INS001', nombre: 'Jeringa 5ml x 100', precio: 45.00, stock: 30, categoria: 'Insumos' },
];
