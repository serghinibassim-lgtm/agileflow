import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../../core/services/toast.service';

const TOAST_STYLES: Record<
  ToastType,
  { container: string; icon: string; iconColor: string }
> = {
  success: {
    container: 'border-green-200 bg-white text-slate-900',
    icon: 'check_circle',
    iconColor: 'text-green-600',
  },
  error: {
    container: 'border-red-200 bg-red-50/70 text-red-900',
    icon: 'error',
    iconColor: 'text-red-600',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50/70 text-amber-950',
    icon: 'warning',
    iconColor: 'text-amber-600',
  },
  info: {
    container: 'border-blue-200 bg-white text-slate-900',
    icon: 'info',
    iconColor: 'text-blue-600',
  },
};

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div
      class="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] sm:w-96 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto rounded-xl border p-3.5 shadow-lg flex items-center justify-between gap-3 text-sm font-medium transition-all"
          [class]="styleFor(toast.type).container"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span
              class="material-symbols-outlined text-[20px] shrink-0"
              [class]="styleFor(toast.type).iconColor"
            >
              {{ styleFor(toast.type).icon }}
            </span>
            <span class="leading-snug break-words">{{ toast.message }}</span>
          </div>

          <button
            type="button"
            class="text-slate-500 hover:text-slate-900 p-1 shrink-0 rounded-md hover:bg-slate-100 transition-colors"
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

  styleFor(type: ToastType) {
    return TOAST_STYLES[type] ?? TOAST_STYLES.info;
  }
}
