import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { installationDescriptionFormProvider } from './installation-description-form.provider';

@Component({
  selector: 'app-permit-installation-details-description',
  standalone: false,
  templateUrl: './installation-description.component.html',
  providers: [installationDescriptionFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsDescriptionComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly pendingRequest = inject(PendingRequestService);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  onSubmit(): void {
    const { next } = getPermitWizardStep('installation-details', 'description', this.changing);

    this.store
      .postTask('installationDescription', this.form.value, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
