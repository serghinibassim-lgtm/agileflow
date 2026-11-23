import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth.service';
import { RoleName } from '../models/enums';

@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly auth = inject(AuthService);

  private requiredRoles: (string | RoleName)[] = [];
  private isVisible = false;

  constructor() {
    effect(() => {
      this.updateView();
    });
  }

  @Input()
  set appHasRole(roles: (string | RoleName)[] | string | RoleName) {
    this.requiredRoles = Array.isArray(roles) ? roles : [roles];
    this.updateView();
  }

  private updateView(): void {
    const hasPermission =
      !this.requiredRoles.length || this.auth.hasAnyRole(this.requiredRoles);

    if (hasPermission && !this.isVisible) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isVisible = true;
    } else if (!hasPermission && this.isVisible) {
      this.viewContainer.clear();
      this.isVisible = false;
    }
  }
}
