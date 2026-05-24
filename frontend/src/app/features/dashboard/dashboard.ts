import { Component, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { AuthStore } from '@features/auth/auth.store';
import { ApiService } from '@core/services/api.service';
import { ToastService } from '@core/services/toast.service';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton';


interface DashboardData {
  ventas_hoy: number;
  ventas_mes: number;
  total_productos: number;
  total_clientes: number;
  stock_bajo: number;
  proximos_vencer: number;
  productos_bajo_stock: { id: number; nombre: string; stock: number; stock_minimo: number; vencimiento: string | null }[];
  productos_por_vencer: { id: number; nombre: string; stock: number; stock_minimo: number; vencimiento: string | null }[];
  ultimas_ventas: { id: number; total: number; items_count: number; creado_en: string }[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DecimalPipe, DatePipe, SkeletonComponent],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">Dashboard</h1>
          <p class="text-base-content/60 text-sm">{{ store.empresaActual().nombre }}</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="stat px-4 py-2 bg-base-200 rounded-box">
            <div class="stat-title text-xs">Ventas Hoy</div>
            <div class="stat-value text-lg text-primary">S/ {{ (data()?.ventas_hoy ?? 0) | number:'1.2-2' }}</div>
          </div>
          <div class="indicator">
            @if (totalAlertas() > 0) {
              <span class="indicator-item badge badge-error badge-xs">{{ totalAlertas() }}</span>
            }
            <div class="stat px-4 py-2 bg-base-200 rounded-box">
              <div class="stat-title text-xs">Alertas</div>
              <div class="stat-value text-lg" [class.text-error]="totalAlertas() > 0" [class.text-success]="totalAlertas() === 0">
                {{ totalAlertas() }}
              </div>
            </div>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          @for (_ of [1,2,3,4]; track $index) {
            <div class="card bg-base-200"><div class="card-body"><app-skeleton [rows]="3" /></div></div>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="stat bg-base-200 rounded-box">
            <div class="stat-figure text-secondary">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
              </svg>
            </div>
            <div class="stat-title">Productos</div>
            <div class="stat-value">{{ data()?.total_productos ?? 0 }}</div>
            <div class="stat-desc">Total registrados</div>
          </div>

          <div class="stat bg-base-200 rounded-box">
            <div class="stat-figure text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
              </svg>
            </div>
            <div class="stat-title">Ventas del Mes</div>
            <div class="stat-value">S/ {{ (data()?.ventas_mes ?? 0) | number:'1.2-2' }}</div>
            <div class="stat-desc">{{ data()?.ultimas_ventas?.length ?? 0 }} transacciones</div>
          </div>

          <div class="stat bg-base-200 rounded-box">
            <div class="stat-figure text-accent">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
              </svg>
            </div>
            <div class="stat-title">Clientes</div>
            <div class="stat-value">{{ data()?.total_clientes ?? 0 }}</div>
            <div class="stat-desc">Registrados</div>
          </div>

          <div class="stat bg-base-200 rounded-box">
            <div class="stat-figure" [class.text-error]="(data()?.stock_bajo ?? 0) > 0">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div class="stat-title">Alertas</div>
            <div class="stat-value" [class.text-error]="(data()?.stock_bajo ?? 0) > 0">
              {{ totalAlertas() }}
            </div>
            <div class="stat-desc">
              @if (store.isBotica()) {
                {{ data()?.proximos_vencer ?? 0 }} por vencer
              } @else {
                {{ data()?.stock_bajo ?? 0 }} stock bajo
              }
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          @if (store.isBotica()) {
            <div class="card bg-base-200 shadow-sm">
              <div class="card-body">
                <h2 class="card-title text-base gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  Próximos a Vencer
                </h2>
                @if ((data()?.productos_por_vencer?.length ?? 0) === 0) {
                  <div class="alert alert-success text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    No hay productos próximos a vencer
                  </div>
                } @else {
                  <div class="overflow-x-auto">
                    <table class="table table-sm">
                      <thead><tr><th>Producto</th><th>Vencimiento</th></tr></thead>
                      <tbody>
                        @for (p of data()?.productos_por_vencer; track p.id) {
                          <tr>
                            <td>{{ p.nombre }}</td>
                            <td><span class="badge badge-warning badge-sm">{{ p.vencimiento | date:'dd/MM/yyyy' }}</span></td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              </div>
            </div>
          } @else {
            <div class="card bg-base-200 shadow-sm">
              <div class="card-body">
                <h2 class="card-title text-base gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-error" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  </svg>
                  Stock Bajo
                </h2>
                @if ((data()?.productos_bajo_stock?.length ?? 0) === 0) {
                  <div class="alert alert-success text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    Todos los productos tienen stock suficiente
                  </div>
                } @else {
                  <div class="overflow-x-auto">
                    <table class="table table-sm">
                      <thead><tr><th>Producto</th><th>Stock</th><th>Mínimo</th></tr></thead>
                      <tbody>
                        @for (p of data()?.productos_bajo_stock; track p.id) {
                          <tr>
                            <td>{{ p.nombre }}</td>
                            <td><span class="badge badge-error badge-sm">{{ p.stock }}</span></td>
                            <td>{{ p.stock_minimo }}</td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              </div>
            </div>
          }

          <div class="card bg-base-200 shadow-sm">
            <div class="card-body">
              <h2 class="card-title text-base gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
                </svg>
                Últimas Ventas
              </h2>
              @if ((data()?.ultimas_ventas?.length ?? 0) === 0) {
                <div class="alert alert-info text-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                  No hay ventas registradas hoy
                </div>
              } @else {
                <div class="overflow-x-auto">
                  <table class="table table-sm">
                    <thead><tr><th>#</th><th>Items</th><th>Total</th><th>Hora</th></tr></thead>
                    <tbody>
                      @for (v of data()?.ultimas_ventas; track v.id) {
                        <tr>
                          <td>{{ v.id }}</td>
                          <td>{{ v.items_count }} productos</td>
                          <td class="font-medium">S/ {{ v.total | number:'1.2-2' }}</td>
                          <td class="text-xs">{{ v.creado_en | date:'HH:mm' }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export default class DashboardComponent {
  protected store = inject(AuthStore);
  #api = inject(ApiService);
  #toast = inject(ToastService);

  loading = signal(true);
  data = signal<DashboardData | null>(null);

  protected totalAlertas = () => {
    const d = this.data();
    if (!d) return 0;
    return this.store.isBotica() ? d.proximos_vencer : d.stock_bajo;
  };

  constructor() {
    this.cargar();
  }

  cargar() {
    this.loading.set(true);
    this.#api.get<DashboardData>('dashboard', { empresa_id: this.store.empresaActual().id }).subscribe({
      next: (res) => { this.data.set(res); this.loading.set(false); },
      error: () => {
        this.data.set(mockDashboard);
        this.loading.set(false);
      },
    });
  }
}

const mockDashboard: DashboardData = {
  ventas_hoy: 1560.50,
  ventas_mes: 45230.00,
  total_productos: 48,
  total_clientes: 124,
  stock_bajo: 3,
  proximos_vencer: 2,
  productos_bajo_stock: [
    { id: 3, nombre: 'Amoxicilina 500mg x 24', stock: 8, stock_minimo: 15, vencimiento: '2026-08-10' },
    { id: 5, nombre: 'Lejía Cloro 1L', stock: 3, stock_minimo: 10, vencimiento: null },
    { id: 10, nombre: 'Detergente Lavanda 1kg', stock: 5, stock_minimo: 20, vencimiento: null },
  ],
  productos_por_vencer: [
    { id: 3, nombre: 'Amoxicilina 500mg x 24', stock: 24, stock_minimo: 15, vencimiento: '2026-08-10' },
    { id: 7, nombre: 'Shampoo Keratina 400ml', stock: 30, stock_minimo: 10, vencimiento: '2026-07-15' },
  ],
  ultimas_ventas: [
    { id: 1024, total: 156.00, items_count: 3, creado_en: new Date().toISOString() },
    { id: 1023, total: 45.50, items_count: 1, creado_en: new Date(Date.now() - 3600000).toISOString() },
    { id: 1022, total: 230.00, items_count: 5, creado_en: new Date(Date.now() - 7200000).toISOString() },
    { id: 1021, total: 12.50, items_count: 1, creado_en: new Date(Date.now() - 10800000).toISOString() },
  ],
};
