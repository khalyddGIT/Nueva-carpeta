import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-boton',
  standalone: true,
  template: `
    <button [class]="'btn btn-' + variant() + ' ' + sizeClass() + ' gap-2'"
      [disabled]="disabled() || loading()"
      (click)="onClick.emit()">
      @if (loading()) { <span class="loading loading-spinner loading-sm"></span> }
      @if (icon() && !loading()) {
        <span [innerHTML]="icon()"></span>
      }
      <ng-content />
    </button>
  `,
  styles: [`:host { display: contents; }`]
})
export class BotonComponent {
  variant = input<'primary' | 'secondary' | 'ghost' | 'danger' | 'success'>('primary');
  size = input<'sm' | 'md' | 'lg'>('md');
  disabled = input(false);
  loading = input(false);
  icon = input<string>();
  onClick = output<void>();

  protected sizeClass() {
    return this.size() === 'sm' ? 'btn-sm' : this.size() === 'lg' ? 'btn-lg' : '';
  }
}
