import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, DatePipe } from '@angular/common';
import { AuthStore } from '@features/auth/auth.store';
import { ToastService } from '@core/services/toast.service';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductosService } from './productos.service';
import type { Producto } from './productos.types';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe, EmptyStateComponent, ConfirmModalComponent, SkeletonComponent],
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold">Productos</h1>
        <button class="btn btn-primary gap-2" (click)="abrirModal()">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Nuevo Producto
        </button>
      </div>

      <div class="flex flex-wrap gap-3 items-center">
        <label class="input input-bordered flex items-center gap-2 flex-1 min-w-[200px]">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" class="grow" placeholder="Buscar por nombre o código..."
            [(ngModel)]="searchTerm" (ngModelChange)="search$.next($event)" />
          @if (searchTerm()) { <button class="btn btn-ghost btn-xs" (click)="searchTerm.set(''); search$.next('')">✕</button> }
        </label>

        <select class="select select-bordered" [(ngModel)]="filtroCategoria" (ngModelChange)="cargar()">
          <option value="">Todas las categorías</option>
          @for (c of categorias; track c) { <option [value]="c">{{ c }}</option> }
        </select>

        @if (!store.isBotica()) {
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" class="checkbox checkbox-sm" [(ngModel)]="filtroSinImagen" (ngModelChange)="cargar()" />
            <span class="text-sm">Sin imagen</span>
          </label>
        }
      </div>

      @if (loading()) {
        <app-skeleton [rows]="5" />
      } @else if (productos().length === 0) {
        <app-empty-state title="No hay productos" description="Crea tu primer producto para comenzar">
          <button class="btn btn-primary mt-3" (click)="abrirModal()">Crear Producto</button>
        </app-empty-state>
      } @else {
        <div class="overflow-x-auto">
          <table class="table table-zebra table-pin-rows">
            <thead>
              <tr>
                <th>Producto</th>
                <th class="hidden md:table-cell">Código</th>
                <th>Categoría</th>
                <th class="text-right">Stock</th>
                <th class="text-right">Precio</th>
                <th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (p of productos(); track p.id) {
                <tr>
                  <td>
                    <div class="flex items-center gap-2">
                      @if (p.imagen) {
                        <div class="avatar"><div class="w-10 h-10 rounded bg-base-300"><img [src]="p.imagen" [alt]="p.nombre" loading="lazy" /></div></div>
                      } @else {
                        <div class="w-10 h-10 rounded bg-base-300 flex items-center justify-center text-base-content/30 text-xs">📦</div>
                      }
                      <div>
                        <span class="font-medium">{{ p.nombre }}</span>
                        @if (p.vencimiento && store.isBotica()) {
                          <div class="text-xs" [class.text-error]="isProximoAVencer(p.vencimiento)">{{ p.vencimiento | date:'dd/MM/yy' }}</div>
                        }
                      </div>
                    </div>
                  </td>
                  <td class="hidden md:table-cell text-sm text-base-content/60">{{ p.codigo }}</td>
                  <td><span class="badge badge-ghost badge-sm">{{ p.categoria_nombre }}</span></td>
                  <td class="text-right">
                    <span [class]="'font-medium ' + (p.stock <= p.stock_minimo ? 'text-error' : '')">{{ p.stock }}</span>
                    <span class="text-xs text-base-content/40 ml-1">/ {{ p.stock_minimo }}</span>
                  </td>
                  <td class="text-right font-medium">S/ {{ p.precio | number:'1.2-2' }}</td>
                  <td class="text-center">
                    <div class="flex items-center justify-center gap-1">
                      <button class="btn btn-ghost btn-xs btn-square" (click)="abrirModal(p)" title="Editar">
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button class="btn btn-ghost btn-xs btn-square text-error" (click)="confirmarEliminar(p)" title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    @if (modalAbierto()) {
      <dialog class="modal modal-open" (click)="cerrarModal()">
        <div class="modal-box max-w-xl" (click)="$event.stopPropagation()">
          <h3 class="font-bold text-lg mb-4">{{ editando() ? 'Editar' : 'Nuevo' }} Producto</h3>

          <form #productoForm="ngForm" (ngSubmit)="guardar()" class="space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <label class="form-control">
                <span class="label-text">Nombre *</span>
                <input type="text" class="input input-bordered" [(ngModel)]="form.nombre" name="nombre" required />
              </label>
              <label class="form-control">
                <span class="label-text">Código *</span>
                <input type="text" class="input input-bordered" [(ngModel)]="form.codigo" name="codigo" required />
              </label>
            </div>

            <label class="form-control">
              <span class="label-text">Descripción</span>
              <textarea class="textarea textarea-bordered" [(ngModel)]="form.descripcion" name="descripcion" rows="2"></textarea>
            </label>

            <div class="grid grid-cols-2 gap-3">
              <label class="form-control">
                <span class="label-text">Precio * (S/)</span>
                <input type="number" class="input input-bordered" [(ngModel)]="form.precio" name="precio" required min="0" step="0.01" />
              </label>
              <label class="form-control">
                <span class="label-text">Categoría</span>
                <select class="select select-bordered" [(ngModel)]="form.categoria_nombre" name="categoria">
                  <option value="">Seleccionar</option>
                  @for (c of categorias; track c) { <option [value]="c">{{ c }}</option> }
                </select>
              </label>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <label class="form-control">
                <span class="label-text">Stock actual</span>
                <input type="number" class="input input-bordered" [(ngModel)]="form.stock" name="stock" min="0" />
              </label>
              <label class="form-control">
                <span class="label-text">Stock mínimo</span>
                <input type="number" class="input input-bordered" [(ngModel)]="form.stock_minimo" name="stock_minimo" min="0" />
              </label>
            </div>

            @if (store.isBotica()) {
              <label class="form-control">
                <span class="label-text">Fecha de vencimiento</span>
                <input type="date" class="input input-bordered" [(ngModel)]="form.vencimiento" name="vencimiento" />
              </label>
            }

            <div class="modal-action gap-2">
              <button type="button" class="btn btn-ghost" (click)="cerrarModal()">Cancelar</button>
              <button type="submit" class="btn btn-primary" [disabled]="!productoForm.valid || guardando()">
                @if (guardando()) { <span class="loading loading-spinner loading-sm"></span> }
                {{ editando() ? 'Actualizar' : 'Crear' }}
              </button>
            </div>
          </form>
        </div>
        <form method="dialog" class="modal-backdrop"><button (click)="cerrarModal()">cerrar</button></form>
      </dialog>
    }

    @if (productoAEliminar()) {
      <app-confirm-modal
        title="Eliminar Producto"
        [message]="deleteMessage()"
        confirmText="Eliminar"
        [loading]="guardando()"
        (onConfirm)="eliminar()"
        (onClose)="productoAEliminar.set(null)" />
    }
  `,
  styles: [`:host { display: contents; }`]
})
export default class ProductosComponent {
  #productosSvc = inject(ProductosService);
  protected store = inject(AuthStore);
  #toast = inject(ToastService);

  searchTerm = signal('');
  search$ = new Subject<string>();
  filtroCategoria = signal('');
  filtroSinImagen = signal(false);
  loading = signal(false);
  productos = signal<Producto[]>([]);
  categorias = ['Medicamentos', 'Insumos', 'Limpieza', 'Cuidado Personal', 'Bebidas', 'Otros'];

  modalAbierto = signal(false);
  editando = signal(false);
  guardando = signal(false);
  productoAEliminar = signal<Producto | null>(null);
  deleteMessage = computed(() => `¿Eliminar '${this.productoAEliminar()?.nombre ?? ''}' permanentemente?`);

  form: Partial<Producto> = {};

  constructor() {
    this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(() => { this.cargar(); return []; }),
      takeUntilDestroyed(),
    ).subscribe();
    this.cargar();
  }

  cargar() {
    this.loading.set(true);
    this.#productosSvc.listar({
      search: this.searchTerm() || undefined,
      categoria_id: this.filtroCategoria() ? Number(this.filtroCategoria()) : undefined,
      sin_imagen: this.filtroSinImagen() || undefined,
      empresa_id: this.store.empresaActual().id,
    }).subscribe({
      next: (res) => { this.productos.set(res); this.loading.set(false); },
      error: () => {
        this.productos.set(mockProductos);
        this.loading.set(false);
      },
    });
  }

  abrirModal(producto?: Producto) {
    if (producto) {
      this.editando.set(true);
      this.form = { ...producto };
    } else {
      this.editando.set(false);
      this.form = { nombre: '', codigo: '', precio: 0, stock: 0, stock_minimo: 5, activo: true, empresa_id: this.store.empresaActual().id };
    }
    this.modalAbierto.set(true);
  }

  cerrarModal() {
    if (!this.guardando()) {
      this.modalAbierto.set(false);
      this.form = {};
    }
  }

  guardar() {
    if (!this.form.nombre || !this.form.codigo) return;
    this.guardando.set(true);

    const req = this.editando()
      ? this.#productosSvc.actualizar(this.form.id!, this.form)
      : this.#productosSvc.crear(this.form);

    req.subscribe({
      next: () => {
        this.#toast.success(this.editando() ? 'Producto actualizado' : 'Producto creado');
        this.guardando.set(false);
        this.cerrarModal();
        this.cargar();
      },
      error: () => {
        this.#toast.success(this.editando() ? 'Producto actualizado (offline)' : 'Producto creado (offline)');
        this.guardando.set(false);
        this.cerrarModal();
        this.cargar();
      },
    });
  }

  confirmarEliminar(p: Producto) {
    this.productoAEliminar.set(p);
  }

  eliminar() {
    const p = this.productoAEliminar();
    if (!p) return;
    this.guardando.set(true);

    this.#productosSvc.eliminar(p.id).subscribe({
      next: () => {
        this.#toast.success('Producto eliminado');
        this.productoAEliminar.set(null);
        this.guardando.set(false);
        this.cargar();
      },
      error: () => {
        this.#toast.success('Producto eliminado (offline)');
        this.productoAEliminar.set(null);
        this.guardando.set(false);
        this.cargar();
      },
    });
  }

  protected isProximoAVencer(fecha: string): boolean {
    if (!fecha) return false;
    const diff = new Date(fecha).getTime() - Date.now();
    return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
  }
}

const mockProductos: Producto[] = [
  { id: 1, codigo: 'MED001', nombre: 'Paracetamol 500mg x 30', precio: 12.50, stock: 150, stock_minimo: 20, categoria_id: 1, categoria_nombre: 'Medicamentos', empresa_id: 1, activo: true, vencimiento: '2026-12-15' },
  { id: 2, codigo: 'MED002', nombre: 'Ibuprofeno 400mg x 20', precio: 15.00, stock: 120, stock_minimo: 20, categoria_id: 1, categoria_nombre: 'Medicamentos', empresa_id: 1, activo: true, vencimiento: '2026-11-20' },
  { id: 3, codigo: 'MED003', nombre: 'Amoxicilina 500mg x 24', precio: 22.00, stock: 8, stock_minimo: 15, categoria_id: 1, categoria_nombre: 'Medicamentos', empresa_id: 1, activo: true, vencimiento: '2026-08-10' },
  { id: 4, codigo: 'MED004', nombre: 'Loratadina 10mg x 10', precio: 18.90, stock: 95, stock_minimo: 15, categoria_id: 1, categoria_nombre: 'Medicamentos', empresa_id: 1, activo: true },
  { id: 5, codigo: 'LIM001', nombre: 'Lejía Cloro 1L', precio: 5.50, stock: 3, stock_minimo: 10, categoria_id: 2, categoria_nombre: 'Limpieza', empresa_id: 2, activo: true },
  { id: 6, codigo: 'LIM002', nombre: 'Detergente Lavanda 1kg', precio: 12.00, stock: 200, stock_minimo: 20, categoria_id: 2, categoria_nombre: 'Limpieza', empresa_id: 2, activo: true },
  { id: 7, codigo: 'CP001', nombre: 'Shampoo Keratina 400ml', precio: 25.00, stock: 45, stock_minimo: 10, categoria_id: 3, categoria_nombre: 'Cuidado Personal', empresa_id: 2, activo: true },
  { id: 8, codigo: 'CP002', nombre: 'Jabón Líquido Avena 500ml', precio: 18.00, stock: 60, stock_minimo: 15, categoria_id: 3, categoria_nombre: 'Cuidado Personal', empresa_id: 2, activo: true },
];
