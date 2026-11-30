import {
  Injectable,
  InjectionToken,
  Injector,
  Type,
  signal,
} from '@angular/core';
import { Observable, Subject } from 'rxjs';

export const DIALOG_DATA = new InjectionToken<any>('DIALOG_DATA');
export const MAT_DIALOG_DATA = DIALOG_DATA;

export class DialogRef<T = any, R = any> {
  private readonly _afterClosed = new Subject<R | undefined>();

  constructor(private readonly closeFn: (result?: R) => void) {}

  close(result?: R): void {
    this.closeFn(result);
  }

  notifyClosed(result?: R): void {
    this._afterClosed.next(result);
    this._afterClosed.complete();
  }

  afterClosed(): Observable<R | undefined> {
    return this._afterClosed.asObservable();
  }
}

export type MatDialogRef<T = any, R = any> = DialogRef<T, R>;

export interface DialogConfig<D = any> {
  data?: D;
  width?: string;
  maxWidth?: string;
  autoFocus?: string;
}

export interface OpenDialog<T = any, R = any> {
  id: string;
  component: Type<T>;
  dialogRef: DialogRef<T, R>;
  injector: Injector;
  config?: DialogConfig;
}

@Injectable({ providedIn: 'root' })
export class DialogService {
  readonly dialogs = signal<OpenDialog[]>([]);
  private counter = 0;

  open<T, D = any, R = any>(
    component: Type<T>,
    config?: DialogConfig<D>,
  ): DialogRef<T, R> {
    const id = `dialog-${++this.counter}`;
    let ref!: DialogRef<T, R>;

    const closeFn = (result?: R) => {
      this.dialogs.update((list) => list.filter((item) => item.id !== id));
      ref.notifyClosed(result);
    };

    ref = new DialogRef<T, R>(closeFn);

    const injector = Injector.create({
      providers: [
        { provide: DialogRef, useValue: ref },
        // For backwards-compatibility with components injecting MatDialogRef
        { provide: 'MatDialogRef', useValue: ref },
        { provide: DIALOG_DATA, useValue: config?.data ?? null },
      ],
    });

    this.dialogs.update((list) => [
      ...list,
      {
        id,
        component,
        dialogRef: ref,
        injector,
        config,
      },
    ]);

    return ref;
  }
}

export const MatDialog = DialogService;
export const MatDialogModule = [];
