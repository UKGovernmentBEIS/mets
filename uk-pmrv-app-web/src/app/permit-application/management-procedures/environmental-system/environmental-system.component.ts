import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { SectionComponent } from '../../shared/section/section.component';
import { environmentalSystemFormProvider } from './environmental-system-form.provider';

@Component({
  selector: 'app-environmental-system',
  standalone: false,
  templateUrl: './environmental-system.component.html',
  providers: [environmentalSystemFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnvironmentalSystemComponent extends SectionComponent {
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly pendingRequest: PendingRequestService,
    readonly router: Router,
    readonly route: ActivatedRoute,
  ) {
    super(store, router, route);
  }

  onSubmit(): void {
    this.store
      .postTask('environmentalManagementSystem', this.form.value, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
