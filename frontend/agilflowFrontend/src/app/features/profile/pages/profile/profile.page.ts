import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { AuthService } from '../../../auth/services/auth.service';
import { RoleName } from '../../../../shared/models/enums';
import { ChangePasswordRequest, UpdateProfileRequest, UserResponse } from '../../../users/models/user.model';
import { UserService } from '../../../users/services/user.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [EmptyStateComponent, PageHeaderComponent, ReactiveFormsModule, StatusBadgeComponent],
  templateUrl: './profile.page.html',
})
export class ProfilePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly savingProfile = signal(false);
  readonly savingPassword = signal(false);
  readonly user = signal<UserResponse | null>(null);
  readonly userId = signal<string | null>(null);
  readonly isSelf = signal(true);
  readonly photoPreview = signal<string | null>(null);

  readonly requiresOldPassword = computed(() => this.isSelf());

  readonly profileForm = this.fb.group({
    firstname: ['', [Validators.required]],
    lastname: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    profilePhoto: ['' as string | null],
  });

  readonly passwordForm = this.fb.group({
    oldPassword: [''],
    newPassword: ['', [Validators.required, Validators.minLength(4)]],
    confirmPassword: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isSelf.set(false);
      this.loadUser(id);
    } else {
      this.isSelf.set(true);
      this.userService.getCurrentUser().subscribe({
        next: (u) => this.applyUser(u),
        error: () => {
          this.loading.set(false);
          this.toast.error('Impossible de charger le profil.');
        },
      });
    }
  }

  private loadUser(id: string): void {
    this.userService.findById(id).subscribe({
      next: (u) => this.applyUser(u),
      error: () => {
        this.loading.set(false);
        this.toast.error('Utilisateur introuvable.');
      },
    });
  }

  private applyUser(u: UserResponse): void {
    this.user.set(u);
    this.userId.set(u.userId);
    this.profileForm.patchValue({
      firstname: u.firstname,
      lastname: u.lastname,
      email: u.email,
      profilePhoto: u.profilePhoto ?? null,
    });
    this.photoPreview.set(u.profilePhoto ?? null);
    this.loading.set(false);
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.type !== 'image/png') {
      this.toast.error('Format PNG requis.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.photoPreview.set(result);
      this.profileForm.patchValue({ profilePhoto: result });
    };
    reader.readAsDataURL(file);
  }

  removePhoto(): void {
    this.photoPreview.set(null);
    this.profileForm.patchValue({ profilePhoto: null });
  }

  saveProfile(): void {
    if (this.profileForm.invalid || !this.userId()) return;
    this.savingProfile.set(true);
    const value = this.profileForm.getRawValue();
    const request: UpdateProfileRequest = {
      firstname: value.firstname ?? '',
      lastname: value.lastname ?? '',
      email: value.email ?? '',
      profilePhoto: value.profilePhoto,
    };
    this.userService.updateProfile(this.userId()!, request).subscribe({
      next: (u) => {
        this.user.set(u);
        this.toast.success('Profil mis à jour.');
        this.savingProfile.set(false);
      },
      error: () => {
        this.toast.error('Erreur lors de la mise à jour du profil.');
        this.savingProfile.set(false);
      },
    });
  }

  savePassword(): void {
    if (this.passwordForm.invalid || !this.userId()) return;
    const value = this.passwordForm.getRawValue();
    if (value.newPassword !== value.confirmPassword) {
      this.toast.error('La confirmation ne correspond pas.');
      return;
    }
    if (this.requiresOldPassword() && !value.oldPassword) {
      this.toast.error('Ancien mot de passe requis.');
      return;
    }
    this.savingPassword.set(true);
    const request: ChangePasswordRequest = {
      oldPassword: this.requiresOldPassword() ? value.oldPassword : null,
      newPassword: value.newPassword ?? '',
    };
    this.userService.changePassword(this.userId()!, request).subscribe({
      next: () => {
        this.toast.success('Mot de passe modifié.');
        this.passwordForm.reset();
        this.savingPassword.set(false);
      },
      error: (err) => {
        const msg = err?.error?.detail || err?.error?.message || 'Erreur lors du changement de mot de passe.';
        this.toast.error(msg);
        this.savingPassword.set(false);
      },
    });
  }

  roleLabel(role: RoleName | string): string {
    return String(role);
  }

  goBack(): void {
    this.router.navigate(['/users']);
  }
}
