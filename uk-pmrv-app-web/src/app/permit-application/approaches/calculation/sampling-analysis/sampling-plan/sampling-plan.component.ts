import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, startWith, switchMap, tap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { SAMPLING_PLAN_FORM, samplingPlanFormProvider } from './sampling-plan-form.provider';

@Component({
  selector: 'app-permit-calculation-sampling-plan',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './sampling-plan.component.html',
  providers: [samplingPlanFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationSamplingPlanComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(SAMPLING_PLAN_FORM);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  isFileUploaded$ = this.form.get('planIds').valueChanges.pipe(
    startWith(this.form.get('planIds').value),
    map((value) => value?.length > 0),
  );

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }

  onContinue(): void {
    const { next } = getPermitWizardStep('calculation', 'sampling-plan');

    this.route.data
      .pipe(
        switchMap((data) =>
          this.store.findTask(data.taskKey).pipe(
            first(),
            switchMap((samplingPlan) =>
              this.store.patchTask(
                data.taskKey,
                {
                  ...samplingPlan?.details,
                  procedurePlan: {
                    ...this.form.value.procedurePlan,
                    procedurePlanIds: this.form.value.planIds?.map((file) => file.uuid),
                  },
                },
                !!this.changing,
                data.statusKey,
              ),
            ),
            switchMap(() => this.store),
            first(),
            tap((state) =>
              this.store.setState({
                ...state,
                permitAttachments: {
                  ...state.permitAttachments,
                  ...this.form.value.planIds?.reduce(
                    (result, item) => ({ ...result, [item.uuid]: item.file.name }),
                    {},
                  ),
                },
              }),
            ),
            this.pendingRequest.trackRequest(),
          ),
        ),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
