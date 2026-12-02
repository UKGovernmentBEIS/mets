import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import { TextareaComponent } from 'govuk-components';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { descriptionFormProvider } from './description-form.provider';

@Component({
  selector: 'app-permit-calculation-description',
  imports: [MonitoringApproachDescriptionPipe, TextareaComponent, SharedModule, PermitTaskComponent],
  templateUrl: './description.component.html',
  providers: [descriptionFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationDescriptionComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  onSubmit(): void {
    const { next } = getPermitWizardStep('calculation', 'description');

    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.patchTask(data.taskKey, this.form.value, true, data.statusKey)),
        this.pendingRequest.trackRequest(),
        switchMap(() => this.store),
        first(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
