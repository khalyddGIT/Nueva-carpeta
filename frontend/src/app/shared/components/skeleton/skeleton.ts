import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    <div class="space-y-3">
      @for (_ of rowArray(); track $index) {
        <div class="skeleton h-4 w-full"></div>
      }
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export class SkeletonComponent {
  rows = input(3);
  protected rowArray = () => new Array(this.rows());
}
