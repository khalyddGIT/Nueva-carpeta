import { Component, inject } from '@angular/core';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast toast-top toast-end z-50 gap-2">
      @for (t of toastService.toasts(); track t.id) {
        <div [class]="'alert alert-' + t.type + ' shadow-lg'">
          <span>{{ t.message }}</span>
          <button class="btn btn-ghost btn-xs" (click)="toastService.remove(t.id)">✕</button>
        </div>
      }
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export class ToastContainerComponent {
  protected toastService = inject(ToastService);
}
