import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './register.page.html',
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    firstname: ['', [Validators.required]],
    lastname: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    organizationName: ['', [Validators.required]],
    organizationDescription: [''],
    organizationEmail: ['', [Validators.email]],
    organizationPhone: [''],
    organizationAddress: [''],
  });

  togglePassword(): void {
    this.hidePassword.update((value) => !value);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const value = this.form.getRawValue();
    this.auth
      .register({
        firstname: value.firstname,
        lastname: value.lastname,
        email: value.email,
        password: value.password,
        organizationName: value.organizationName,
        organizationDescription: value.organizationDescription || null,
        organizationEmail: value.organizationEmail || null,
        organizationPhone: value.organizationPhone || null,
        organizationAddress: value.organizationAddress || null,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.toast.success('Inscription réussie. Bienvenue !');
          this.router.navigateByUrl('/dashboard');
        },
        error: () => this.loading.set(false),
      });
  }
}