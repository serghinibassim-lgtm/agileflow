import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div
      class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-96 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto rounded-lg border bg-white p-3.5 shadow-lg flex items-center justify-between gap-3 text-sm transition-all"
          [class.border-slate-200]="toast.type !== 'error'"
          [class.text-slate-900]="toast.type !== 'error'"
          [class.border-red-200]="toast.type === 'error'"
          [class.bg-red-50/50]="toast.type === 'error'"
          [class.text-red-900]="toast.type === 'error'"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            @if (toast.type === 'success') {
              <span class="material-symbols-outlined text-emerald-600 text-[20px] shrink-0">check_circle</span>
            } @else if (toast.type === 'error') {
              <span class="material-symbols-outlined text-red-600 text-[20px] shrink-0">error</span>
            } @else {
              <span class="material-symbols-outlined text-slate-700 text-[20px] shrink-0">info</span>
            }
            <span class="truncate">{{ toast.message }}</span>
          </div>

          <button
            type="button"
            class="text-slate-400 hover:text-red-600 p-1 shrink-0 rounded transition-colors"
            aria-label="Fermer la notification"
            (click)="toastService.dismiss(toast.id)"
          >
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
