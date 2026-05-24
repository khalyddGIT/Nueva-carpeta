import { Component } from '@angular/core';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  template: `
    <div class="space-y-6">
      <h1 class="text-2xl font-bold">Configuración</h1>

      <div class="card bg-base-200 shadow-sm">
        <div class="card-body">
          <h2 class="card-title">Datos de la Empresa</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label class="form-control">
              <span class="label-text">Razón Social</span>
              <input type="text" class="input input-bordered" value="Dasha Comercial S.A.C." />
            </label>
            <label class="form-control">
              <span class="label-text">RUC</span>
              <input type="text" class="input input-bordered" placeholder="20XXXXXXXXX" />
            </label>
            <label class="form-control">
              <span class="label-text">Dirección</span>
              <input type="text" class="input input-bordered" />
            </label>
            <label class="form-control">
              <span class="label-text">Teléfono</span>
              <input type="text" class="input input-bordered" />
            </label>
          </div>
          <div class="card-actions mt-4">
            <button class="btn btn-primary">Guardar Cambios</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export default class ConfiguracionComponent {}
