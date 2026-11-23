import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import {
  AcceptanceCriterionResponse,
  BacklogItemResponse,
} from '../../models/backlog.model';
import { BacklogService } from '../../services/backlog.service';

export interface AcceptanceCriteriaDialogData {
  item: BacklogItemResponse;
}

@Component({
  selector: 'app-acceptance-criteria-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './acceptance-criteria-dialog.component.html',
})
export class AcceptanceCriteriaDialogComponent {
  private readonly backlogService = inject(BacklogService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly data = inject<AcceptanceCriteriaDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<AcceptanceCriteriaDialogComponent, boolean>);

  readonly canManageCriteria = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.PRODUCT_OWNER,
    ]),
  );

  readonly criteria = signal<AcceptanceCriterionResponse[]>([]);
  readonly criterionControl = new FormControl('', { nonNullable: true });
  changed = false;

  constructor() {
    this.load();
  }

  add(): void {
    const description = this.criterionControl.value.trim();
    if (!description) {
      return;
    }
    this.backlogService
      .createAcceptanceCriterion({ backlogItemId: this.data.item.id, description })
      .subscribe(() => {
        this.toast.success('Critère ajouté.');
        this.criterionControl.reset();
        this.changed = true;
        this.load();
      });
  }

  remove(criterion: AcceptanceCriterionResponse): void {
    this.backlogService.deleteAcceptanceCriterion(criterion.id).subscribe(() => {
      this.toast.success('Critère supprimé.');
      this.changed = true;
      this.load();
    });
  }

  close(): void {
    this.dialogRef.close(this.changed);
  }

  private load(): void {
    this.backlogService.findAcceptanceCriteria().subscribe((criteria) => {
      this.criteria.set(criteria.filter((criterion) => criterion.backlogItemId === this.data.item.id));
    });
  }
}
