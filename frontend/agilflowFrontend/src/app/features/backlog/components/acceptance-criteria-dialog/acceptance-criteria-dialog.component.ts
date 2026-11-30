import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
import { AcceptanceCriterionResponse, BacklogItemResponse } from '../../models/backlog.model';
import { BacklogService } from '../../services/backlog.service';

export interface AcceptanceCriteriaDialogData {
  item: BacklogItemResponse;
}

@Component({
  selector: 'app-acceptance-criteria-dialog',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './acceptance-criteria-dialog.component.html',
})
export class AcceptanceCriteriaDialogComponent {
  private readonly backlogService = inject(BacklogService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly data = inject<AcceptanceCriteriaDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<AcceptanceCriteriaDialogComponent, boolean>);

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
      this.criteria.set(criteria.filter((c) => c.backlogItemId === this.data.item.id));
    });
  }
}
