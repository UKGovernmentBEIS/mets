import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../../core/interfaces/pending-request.interface';
import { SAMPLING_ANALYSIS_FORM, samplingAnalysisFormProvider } from './sampling-analysis-form.provider';

@Component({
  selector: 'app-permit-calculation-sampling-analysis',
  imports: [PermitTaskComponent, SharedModule, SharedPermitModule],
  templateUrl: './sampling-analysis.component.html',
  providers: [samplingAnalysisFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationSamplingAnalysisComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(SAMPLING_ANALYSIS_FORM);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  private readonly initialExist = this.form.value.exist;

  onContinue(): void {
    const { next } = getPermitWizardStep('calculation', 'sampling-analysis');
    const nextStep = this.form.value.exist ? next : '../';

    let sectionStatus: boolean;
    if (this.initialExist === this.form.value.exist) {
      sectionStatus = this.form.value.exist === false ? true : this.changing ? true : false;
    } else {
      sectionStatus = this.form.value.exist === false ? true : false;
    }

    this.route.data
      .pipe(
        switchMap((data) =>
          this.store.findTask(data.taskKey).pipe(
            first(),
            switchMap((samplingPlan) =>
              this.store.postTask(
                data.taskKey,
                {
                  exist: this.form.value.exist,
                  details: this.form.value.exist
                    ? {
                        ...samplingPlan?.details,
                        analysis: {
                          ...this.form.value.analysis,
                        },
                      }
                    : undefined,
                },
                sectionStatus,
                data.statusKey,
              ),
            ),
            this.pendingRequest.trackRequest(),
          ),
        ),
      )
      .subscribe(() => this.router.navigate([nextStep], { relativeTo: this.route, state: { notification: true } }));
  }
}
