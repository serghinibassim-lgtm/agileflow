import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { DIALOG_DATA, DialogRef } from '../../../../shared/services/dialog.service';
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
  imports: [ReactiveFormsModule],
  templateUrl: './sprint-backlog-dialog.component.html',
})
export class SprintBacklogDialogComponent {
  private readonly sprintService = inject(SprintService);
  private readonly backlogService = inject(BacklogService);
  private readonly toast = inject(ToastService);
  readonly auth = inject(AuthService);
  readonly data = inject<SprintBacklogDialogData>(DIALOG_DATA);
  readonly dialogRef = inject(DialogRef<SprintBacklogDialogComponent, boolean>);

  readonly canManageSprintBacklog = computed(() =>
    this.auth.hasAnyRole([
      RoleName.ADMIN_SYS,
      RoleName.ADMIN_ORGANISATION,
      RoleName.SCRUM_MASTER,
      RoleName.PRODUCT_OWNER,
    ]),
  );

  readonly items = signal<SprintBacklogItemResponse[]>([]);
  readonly backlogItems = signal<BacklogItemResponse[]>([]);
  readonly backlogItemControl = new FormControl('', { nonNullable: true });
  readonly pointsControl = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1)],
  });
  readonly notesControl = new FormControl('', { nonNullable: true });
  changed = false;

  readonly currentSprintItems = computed(() =>
    this.items().filter((item) => item.sprintId === this.data.sprint.id),
  );

  readonly availableBacklogItems = computed(() => {
    const assignedIds = new Set(this.currentSprintItems().map((item) => item.backlogItemId));
    return this.backlogItems().filter(
      (item) => item.projectId === this.data.sprint.projectId && !assignedIds.has(item.id),
    );
  });

  constructor() {
    this.backlogService.findAll().subscribe((items) => this.backlogItems.set(items));
    this.load();
  }

  backlogTitle(backlogItemId: string | null | undefined): string {
    if (!backlogItemId) {
      return 'Élément';
    }
    const item = this.backlogItems().find((entry) => entry.id === backlogItemId);
    return item ? item.title : `Élément ${backlogItemId.slice(0, 8)}`;
  }

  addItem(): void {
    const backlogItemId = this.backlogItemControl.value;
    if (!backlogItemId || this.pointsControl.invalid) {
      return;
    }

    this.sprintService
      .addSprintBacklogItem({
        sprintId: this.data.sprint.id,
        backlogItemId,
        plannedStoryPoints: Number(this.pointsControl.value) || 1,
        notes: this.notesControl.value.trim() || null,
      })
      .subscribe(() => {
        this.toast.success('Élément ajouté au sprint backlog.');
        this.backlogItemControl.reset();
        this.notesControl.reset();
        this.pointsControl.setValue(1);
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

  close(): void {
    this.dialogRef.close(this.changed);
  }

  private load(): void {
    this.sprintService.findSprintBacklogItems().subscribe((items) => this.items.set(items));
  }
}
