import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../components/confirm-dialog/confirm-dialog.component';
import { DialogService } from './dialog.service';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly dialog = inject(DialogService);

  confirm(data: ConfirmDialogData): Observable<boolean> {
    return this.dialog
      .open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
        data,
        width: '440px',
      })
      .afterClosed()
      .pipe(map((result) => result === true));
  }

  delete(message: string, title = 'Confirmer la suppression'): Observable<boolean> {
    return this.confirm({
      title,
      message,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      icon: 'delete',
      danger: true,
    });
  }
}
