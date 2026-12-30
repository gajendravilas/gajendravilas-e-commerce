import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'gv-toasts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="gv-toasts" aria-live="polite">
      @for (t of toastService.toasts(); track t.id) {
        <div class="gv-toast" [class]="'gv-toast gv-toast--' + t.type" (click)="toastService.dismiss(t.id)">
          <span>{{ t.text }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .gv-toasts {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 120;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 340px;
    }
    .gv-toast {
      padding: 12px 16px;
      border-radius: var(--gv-radius-md);
      color: #fff;
      font-size: 0.86rem;
      font-weight: 500;
      box-shadow: var(--gv-shadow-lg);
      cursor: pointer;
      &--success { background: var(--gv-success); }
      &--error   { background: var(--gv-danger); }
      &--info    { background: var(--gv-surface-dark); }
    }
  `]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
