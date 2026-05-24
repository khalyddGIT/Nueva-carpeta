import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center py-16 text-base-content/60">
      <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16 mb-4 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
      </svg>
      <p class="text-lg font-medium">{{ title() }}</p>
      @if (description()) {
        <p class="text-sm mt-1">{{ description() }}</p>
      }
      <ng-content />
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export class EmptyStateComponent {
  title = input.required<string>();
  description = input<string>();
}
