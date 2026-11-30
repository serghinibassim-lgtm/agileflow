import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { DialogService, OpenDialog } from '../../services/dialog.service';

@Component({
  selector: 'app-dialog-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    @for (dialog of dialogService.dialogs(); track dialog.id) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-fade"
        role="dialog"
        aria-modal="true"
        (click)="onBackdropClick($event, dialog)"
      >
        <div
          class="dialog-panel w-full bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
          [style.max-width]="dialog.config?.width || '640px'"
          (click)="$event.stopPropagation()"
        >
          <ng-container
            *ngComponentOutlet="dialog.component; injector: dialog.injector"
          />
        </div>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: contents;
      }
    `,
  ],
})
export class DialogContainerComponent {
  readonly dialogService = inject(DialogService);

  @HostListener('document:keydown.escape', ['$event'])
  onEscape(event: Event): void {
    const list = this.dialogService.dialogs();
    if (list.length > 0) {
      event.preventDefault();
      const topDialog = list[list.length - 1];
      topDialog.dialogRef.close();
    }
  }

  onBackdropClick(event: MouseEvent, dialog: OpenDialog): void {
    if (event.target === event.currentTarget) {
      dialog.dialogRef.close();
    }
  }
}
