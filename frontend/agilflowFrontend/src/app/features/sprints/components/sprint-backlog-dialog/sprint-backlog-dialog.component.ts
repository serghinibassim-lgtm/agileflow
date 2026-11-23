import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { BacklogItemResponse } from '../../../backlog/models/backlog.model';
import { BacklogService } from '../../../backlog/services/backlog.service';
import { SprintBacklogItemResponse, SprintResponse } from '../../models/sprint.model';
import { SprintService } from '../../services/sprint.service';

export interface SprintBacklogDialogData {
  sprint: SprintResponse;
}

@Component({
  selector: 'app-sprint-backlog-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './sprint-backlog-dialog.component.html',
})
export class SprintBacklogDialogComponent {
  private readonly sprintService = inject(SprintService);
  private readonly backlogService = inject(BacklogService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly data = inject<SprintBacklogDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<SprintBacklogDialogComponent, boolean>);

  readonly canManageSprintBacklog = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
      RoleName.PRODUCT_OWNER,
    ]),
  );

  readonly sprintItems = signal<SprintBacklogItemResponse[]>([]);
  readonly backlogItems = signal<BacklogItemResponse[]>([]);
  readonly backlogItemControl = new FormControl('', { nonNullable: true });
  readonly pointsControl = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1)],
  });
  readonly notesControl = new FormControl('', { nonNullable: true });
  changed = false;

  readonly currentSprintItems = computed(() =>
    this.sprintItems().filter((item) => item.sprintId === this.data.sprint.id),
  );

  readonly availableBacklogItems = computed(() => {
    const existing = new Set(this.currentSprintItems().map((item) => item.backlogItemId));
    return this.backlogItems().filter((item) => !existing.has(item.id));
  });

  constructor() {
    this.backlogService.findAll().subscribe((items) => this.backlogItems.set(items));
    this.load();
  }

  addItem(): void {
    if (!this.backlogItemControl.value || this.pointsControl.invalid) {
      return;
    }
    this.sprintService
      .addSprintBacklogItem({
        sprintId: this.data.sprint.id,
        backlogItemId: this.backlogItemControl.value,
        plannedStoryPoints: Number(this.pointsControl.value),
        notes: this.notesControl.value || null,
      })
      .subscribe(() => {
        this.toast.success('Élément ajouté au sprint.');
        this.backlogItemControl.reset();
        this.pointsControl.setValue(1);
        this.notesControl.reset();
        this.changed = true;
        this.load();
      });
  }

  removeItem(item: SprintBacklogItemResponse): void {
    this.sprintService.removeSprintBacklogItem(item.id).subscribe(() => {
      this.toast.success('Élément retiré du sprint.');
      this.changed = true;
      this.load();
    });
  }

  backlogTitle(backlogItemId: string | null): string {
    return this.backlogItems().find((item) => item.id === backlogItemId)?.title ?? 'Élément supprimé';
  }

  close(): void {
    this.dialogRef.close(this.changed);
  }

  private load(): void {
    this.sprintService.findSprintBacklogItems().subscribe((items) => this.sprintItems.set(items));
  }
}
