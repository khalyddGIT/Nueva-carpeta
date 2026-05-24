import { Component, inject } from '@angular/core';
import { AuthStore } from '@features/auth/auth.store';

@Component({
  selector: 'app-empresa-switch',
  standalone: true,
  template: `
    <div class="flex items-center gap-2">
      <span class="text-xs font-medium">Botica</span>
      <input type="checkbox" class="toggle toggle-primary toggle-sm"
        [checked]="!store.isBotica()"
        (change)="store.toggleEmpresa()" />
      <span class="text-xs font-medium">Tienda</span>
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export class EmpresaSwitchComponent {
  protected store = inject(AuthStore);
}
