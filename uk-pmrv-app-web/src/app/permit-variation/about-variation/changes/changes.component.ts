import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PERMIT_TASK_FORM } from '../../../permit-application/shared/permit-task-form.token';
import { PermitVariationStore } from '../../store/permit-variation.store';
import { significantChangesMonitoringMethodologyPlan } from '../about-variation';
import { nonSignificantChanges, significantChangesMonitoringPlan } from '../about-variation';
import { changesFormProvider } from './changes-form.provider';

@Component({
  selector: 'app-permit-variation-changes',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './changes.component.html',
  providers: [changesFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitVariationChangesComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitVariationStore);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  nonSignificantChanges = nonSignificantChanges;
  nonSignificantChangesKeys = Object.keys(nonSignificantChanges);

  significantChangesMonitoringPlan = significantChangesMonitoringPlan;
  significantChangesMonitoringPlanKeys = Object.keys(significantChangesMonitoringPlan);

  significantChangesMonitoringMethodologyPlan = significantChangesMonitoringMethodologyPlan;
  significantChangesMonitoringMethodologyPlanKeys = Object.keys(significantChangesMonitoringMethodologyPlan);

  isVariationRegulatorLed = this.store.isVariationRegulatorLedRequest;

  onContinue(): void {
    const { next } = getPermitWizardStep('about-variation', 'changes', this.changing);

    this.store
      .pipe(
        first(),
        switchMap((state) => {
          return this.store.postVariationDetails({
            ...state.permitVariationDetails,
            modifications: this.buildData() as any,
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }

  private buildData() {
    const result: Array<{ type: string; otherSummary?: any }> = [];

    Object.entries(this.form.value).forEach(([key, values]) => {
      if (key === 'nonSignificantChanges') {
        (values as Array<string>)?.forEach((value) => {
          if (value !== 'OTHER_NON_SIGNFICANT') {
            result.push({ type: value });
          } else {
            result.push({ type: value, otherSummary: this.form.get('otherNonSignficantSummary').value });
          }
        });
      }

      if (key === 'significantChangesMonitoringPlan') {
        (values as Array<string>)?.forEach((value) => {
          if (value !== 'OTHER_MONITORING_PLAN') {
            result.push({ type: value });
          } else {
            result.push({ type: value, otherSummary: this.form.get('otherMonitoringPlanSummary').value });
          }
        });
      }

      if (key === 'significantChangesMonitoringMethodologyPlan') {
        (values as Array<string>)?.forEach((value) => {
          if (value !== 'OTHER_MONITORING_METHODOLOGY_PLAN') {
            result.push({ type: value });
          } else {
            result.push({ type: value, otherSummary: this.form.get('otherMonitoringMethodologyPlanSummary').value });
          }
        });
      }
    });

    return result;
  }
}
