import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { MmpInstallationDescriptionProvider } from './mmp-installation-description-form.provider';

@Component({
  selector: 'app-permit-mmp-installation-description',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './mmp-installation-description.component.html',
  providers: [MmpInstallationDescriptionProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpInstallationDescriptionComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));

  onContinue(): void {
    const { next } = getPermitWizardStep('mmp-installation-description', null, this.changing);

    combineLatest([this.permitTask$, this.store])
      .pipe(
        first(),
        switchMap(([permitTask, state]) =>
          this.store.patchTask(
            permitTask,
            {
              ...state.permit.monitoringMethodologyPlans,
              digitizedPlan: {
                ...state.permit.monitoringMethodologyPlans?.digitizedPlan,
                installationDescription: {
                  ...state.permit.monitoringMethodologyPlans?.digitizedPlan?.installationDescription,
                  description: this.form.value.description,
                },
              },
            },
            !!this.changing,
            'mmpInstallationDescription',
          ),
        ),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
