import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    <dialog class="modal modal-open" (click)="onCancel()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <h3 class="font-bold text-lg">{{ title() }}</h3>
        <p class="py-4">{{ message() }}</p>
        <div class="modal-action">
          <button class="btn btn-ghost" (click)="onCancel()">Cancelar</button>
          <button class="btn btn-error" (click)="onConfirm.emit()" [disabled]="loading()">
            @if (loading()) { <span class="loading loading-spinner loading-sm"></span> }
            {{ confirmText() }}
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button (click)="onCancel()">cerrar</button>
      </form>
    </dialog>
  `,
  styles: [`:host { display: contents; }`]
})
export class ConfirmModalComponent {
  title = input('Confirmar');
  message = input('¿Estás seguro de realizar esta acción?');
  confirmText = input('Confirmar');
  loading = input(false);
  onConfirm = output<void>();
  onClose = output<void>();

  protected onCancel() {
    if (!this.loading()) this.onClose.emit();
  }
}
