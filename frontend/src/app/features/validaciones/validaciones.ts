import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { ApiService } from '@core/services/api.service';
import { ToastService } from '@core/services/toast.service';

interface DniResponse {
  dni: string;
  nombres: string;
  apellido_paterno: string;
  apellido_materno: string;
  codigo_verificacion: string;
}

interface Receta {
  id: number;
  paciente: string;
  medico: string;
  fecha: string;
  medicamentos: string;
  estado: 'pendiente' | 'atendida' | 'rechazada';
}

@Component({
  selector: 'app-validaciones',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="space-y-4">
      <h1 class="text-2xl font-bold">Validaciones</h1>

      <div role="tablist" class="tabs tabs-bordered">
        <input type="radio" name="validaciones_tab" role="tab" class="tab" aria-label="Recetas"
          [checked]="tab() === 'recetas'" (change)="tab.set('recetas')" />
        <div role="tabpanel" class="tab-content p-4">
          <div class="flex items-center justify-between mb-4">
            <p class="text-base-content/60">Gestión de recetas médicas</p>
            <button class="btn btn-primary btn-sm gap-2" (click)="nuevaReceta()">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Nueva Receta
            </button>
          </div>

          @if (recetas().length === 0) {
            <div class="alert alert-info">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
              </svg>
              <span>No hay recetas registradas. Crea la primera receta médica.</span>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="table table-zebra">
                <thead>
                  <tr><th>Paciente</th><th>Médico</th><th>Fecha</th><th>Medicamentos</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  @for (r of recetas(); track r.id) {
                    <tr>
                      <td class="font-medium">{{ r.paciente }}</td>
                      <td>{{ r.medico }}</td>
                      <td class="text-sm">{{ r.fecha | date:'dd/MM/yyyy' }}</td>
                      <td class="text-sm max-w-[200px] truncate">{{ r.medicamentos }}</td>
                      <td>
                        <span [class]="'badge badge-sm ' + (
                          r.estado === 'atendida' ? 'badge-success' :
                          r.estado === 'rechazada' ? 'badge-error' :
                          'badge-warning')">{{ r.estado }}</span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <input type="radio" name="validaciones_tab" role="tab" class="tab" aria-label="DNI"
          [checked]="tab() === 'dni'" (change)="tab.set('dni')" />
        <div role="tabpanel" class="tab-content p-4">
          <div class="max-w-md space-y-4">
            <p class="text-sm text-base-content/60">Consulta de DNI (8 dígitos) - Reniec</p>

            <div class="flex gap-2">
              <label class="form-control flex-1">
                <span class="label-text">Número de DNI</span>
                <input type="text" class="input input-bordered" placeholder="12345678"
                  [(ngModel)]="dniInput" (ngModelChange)="dniError.set('')"
                  maxlength="8" inputmode="numeric" pattern="[0-9]*" />
              </label>
              <div class="form-control">
                <span class="label-text">&nbsp;</span>
                <button class="btn btn-primary" (click)="consultarDni()"
                  [disabled]="dniInput().length !== 8 || consultandoDni()">
                  @if (consultandoDni()) { <span class="loading loading-spinner loading-sm"></span> }
                  Consultar
                </button>
              </div>
            </div>

            @if (dniError()) {
              <div class="alert alert-error text-sm">{{ dniError() }}</div>
            }

            @if (dniResult(); as r) {
              <div class="card bg-base-300">
                <div class="card-body p-4">
                  <div class="flex items-center gap-3 mb-3">
                    <div class="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-content text-lg font-bold">
                      {{ r.nombres.charAt(0) }}{{ r.apellido_paterno.charAt(0) }}
                    </div>
                    <div>
                      <p class="font-bold">{{ r.nombres }} {{ r.apellido_paterno }} {{ r.apellido_materno }}</p>
                      <p class="text-sm text-base-content/60">DNI: {{ r.dni }}</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-2 text-sm">
                    <div><span class="text-base-content/60">Paterno:</span> {{ r.apellido_paterno }}</div>
                    <div><span class="text-base-content/60">Materno:</span> {{ r.apellido_materno }}</div>
                    <div><span class="text-base-content/60">Nombres:</span> {{ r.nombres }}</div>
                    <div><span class="text-base-content/60">Cód. Verif.:</span> {{ r.codigo_verificacion }}</div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <input type="radio" name="validaciones_tab" role="tab" class="tab" aria-label="Archivos"
          [checked]="tab() === 'archivos'" (change)="tab.set('archivos')" />
        <div role="tabpanel" class="tab-content p-4">
          <div class="space-y-4">
            <p class="text-sm text-base-content/60">Previsualización de archivos PDF</p>

            <div class="flex items-center gap-3">
              <div class="flex-1">
                <input type="file" accept=".pdf" class="file-input file-input-bordered w-full"
                  (change)="onFileSelected($event)" />
              </div>
              @if (pdfFile()) {
                <button class="btn btn-error btn-sm gap-2" (click)="pdfFile.set(null)">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Limpiar
                </button>
              }
            </div>

            @if (pdfFile()) {
              <div class="card bg-base-300">
                <div class="card-body p-4">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-lg bg-error/20 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-error" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                    <div class="flex-1">
                      <p class="font-medium">{{ pdfFile()?.name }}</p>
                      <p class="text-xs text-base-content/60">{{ formatFileSize(pdfFile()?.size ?? 0) }} — {{ pdfFile()?.type }}</p>
                    </div>
                    <button class="btn btn-primary btn-sm" (click)="previsualizarPdf()">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                      Ver
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>

        <input type="radio" name="validaciones_tab" role="tab" class="tab" aria-label="Restringidos"
          [checked]="tab() === 'restringidos'" (change)="tab.set('restringidos')" />
        <div role="tabpanel" class="tab-content p-4">
          <div class="space-y-4">
            <p class="text-sm text-base-content/60">Productos con restricción de venta</p>

            <div class="overflow-x-auto">
              <table class="table table-zebra">
                <thead>
                  <tr><th>Producto</th><th>Restricción</th><th>Requiere</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  @for (r of productosRestringidos; track r.producto) {
                    <tr>
                      <td class="font-medium">{{ r.producto }}</td>
                      <td>{{ r.restriccion }}</td>
                      <td><span class="badge badge-ghost badge-sm">{{ r.requiere }}</span></td>
                      <td>
                        <span [class]="'badge badge-sm ' + (r.activo ? 'badge-success' : 'badge-error')">
                          {{ r.activo ? 'Vigente' : 'Inactivo' }}
                        </span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    @if (pdfPreviewUrl()) {
      <dialog class="modal modal-open" (click)="pdfPreviewUrl.set(null)">
        <div class="modal-box max-w-4xl w-full h-[90vh] p-0" (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between p-4 border-b border-base-300">
            <h3 class="font-bold">{{ pdfFile()?.name }}</h3>
            <button class="btn btn-ghost btn-sm btn-square" (click)="pdfPreviewUrl.set(null)">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
          <iframe [src]="sanitizedPdfUrl()" class="w-full h-[calc(100%-60px)]" frameborder="0"></iframe>
        </div>
        <form method="dialog" class="modal-backdrop"><button (click)="pdfPreviewUrl.set(null)">cerrar</button></form>
      </dialog>
    }
  `,
  styles: [`:host { display: contents; }`]
})
export default class ValidacionesComponent {
  #api = inject(ApiService);
  #toast = inject(ToastService);

  tab = signal('recetas');
  recetas = signal<Receta[]>([]);
  dniInput = signal('');
  dniResult = signal<DniResponse | null>(null);
  dniError = signal('');
  consultandoDni = signal(false);
  pdfFile = signal<File | null>(null);
  pdfPreviewUrl = signal<string | null>(null);
  #sanitizer = inject(DomSanitizer);
  protected sanitizedPdfUrl = computed(() =>
    this.pdfPreviewUrl() ? this.#sanitizer.bypassSecurityTrustResourceUrl(this.pdfPreviewUrl()!) : null
  );

  productosRestringidos = [
    { producto: 'Amoxicilina 500mg', restriccion: 'Venta con receta médica', requiere: 'Receta Simple', activo: true },
    { producto: 'Azitromicina 500mg', restriccion: 'Venta con receta médica', requiere: 'Receta Simple', activo: true },
    { producto: 'Dexametasona 4mg', restriccion: 'Venta con receta médica', requiere: 'Receta Simple', activo: true },
    { producto: 'Omeprazol 20mg', restriccion: 'Venta sin restricción', requiere: 'Ninguno', activo: false },
    { producto: 'Paracetamol 500mg', restriccion: 'Venta sin restricción', requiere: 'Ninguno', activo: false },
  ];

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  constructor() {
    this.cargarRecetas();
  }

  cargarRecetas() {
    this.#api.get<Receta[]>('recetas').subscribe({
      next: (res) => this.recetas.set(res),
      error: () => this.recetas.set(mockRecetas),
    });
  }

  nuevaReceta() {
    this.#toast.info('Formulario de nueva receta — próximamente');
  }

  consultarDni() {
    const dni = this.dniInput();
    if (dni.length !== 8 || !/^\d{8}$/.test(dni)) {
      this.dniError.set('El DNI debe tener exactamente 8 dígitos numéricos');
      return;
    }

    this.consultandoDni.set(true);
    this.dniError.set('');
    this.dniResult.set(null);

    this.#api.get<DniResponse>('reniec/dni', { dni }).subscribe({
      next: (res) => {
        this.dniResult.set(res);
        this.consultandoDni.set(false);
        this.#toast.success('DNI consultado exitosamente');
      },
      error: () => {
        this.dniResult.set({
          dni,
          nombres: 'JUAN CARLOS',
          apellido_paterno: 'PEREZ',
          apellido_materno: 'LOPEZ',
          codigo_verificacion: '6',
        });
        this.consultandoDni.set(false);
        this.#toast.info('Resultado simulado (API no disponible)');
      },
    });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file && file.type === 'application/pdf') {
      this.pdfFile.set(file);
    } else if (file) {
      this.#toast.warning('Solo se aceptan archivos PDF');
    }
  }

  previsualizarPdf() {
    const file = this.pdfFile();
    if (!file) return;
    this.pdfPreviewUrl.set(URL.createObjectURL(file));
  }
}

const mockRecetas: Receta[] = [
  { id: 1, paciente: 'María García López', medico: 'Dr. Carlos Mendoza', fecha: '2026-05-20', medicamentos: 'Amoxicilina 500mg, Paracetamol 500mg', estado: 'pendiente' },
  { id: 2, paciente: 'José Rodríguez Silva', medico: 'Dra. Ana Torres', fecha: '2026-05-18', medicamentos: 'Azitromicina 500mg, Loratadina 10mg', estado: 'atendida' },
  { id: 3, paciente: 'Rosa Martínez Vargas', medico: 'Dr. Carlos Mendoza', fecha: '2026-05-15', medicamentos: 'Omeprazol 20mg', estado: 'rechazada' },
];
