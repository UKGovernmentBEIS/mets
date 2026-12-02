import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { TaskKey } from '@permit-application/shared/types/permit-task.type';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { MeasurementOfCO2EmissionPointCategoryAppliedTier, MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

import { PendingRequestService } from '../../../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../../../core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '../../../../shared/permit-task-form.token';
import { MEASUREMENTCategoryTierStatus } from '../../measurement-status';
import { appliedStandardFormProvider } from './applied-standard-form.provider';

@Component({
  selector: 'app-permit-measument-co2-applied-standard',
  imports: [AsyncPipe, PermitTaskComponent, SharedModule, SharedPermitModule],
  template: `
    <app-permit-task returnLink="../../../" returnLinkSubtext="Measurement CO2">
      <div class="govuk-grid-row">
        <div class="govuk-grid-column-three-quarters">
          @let tier = categoryAppliedTier();

          <app-wizard-step
            (formSubmit)="onSubmit()"
            [formGroup]="form"
            caption="{{ 'MEASUREMENT_CO2' | monitoringApproachDescription }}, {{
              tier | emissionPointCategoryName | async
            }}"
            heading="Applied standard"
            submitText="Continue"
            [hideSubmit]="!state().isEditable">
            <app-applied-standard-form></app-applied-standard-form>
          </app-wizard-step>
        </div>
      </div>
    </app-permit-task>
  `,
  providers: [appliedStandardFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementCo2AppliedStandardComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  readonly state = toSignal(this.store);
  readonly index = toSignal(this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index')))));
  readonly categoryAppliedTier = computed(
    () =>
      (this.state().permit.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
        ?.emissionPointCategoryAppliedTiers?.[this.index()],
  );

  onSubmit(): void {
    const tierIndex = this.index();
    const { next } = getPermitWizardStep('measurement', 'applied-standard', this.changing);

    this.store
      .pipe(
        first(),
        switchMap((state) =>
          this.store
            .findTask<
              MeasurementOfCO2EmissionPointCategoryAppliedTier[]
            >('monitoringApproaches.MEASUREMENT_CO2.emissionPointCategoryAppliedTiers')
            .pipe(
              first(),
              switchMap((tiers) =>
                this.store.postTask(
                  `monitoringApproaches.MEASUREMENT_CO2.emissionPointCategoryAppliedTiers` as TaskKey,
                  this.isNewAppliedStandard(tierIndex, tiers)
                    ? [...(tiers ?? []), { appliedStandard: this.form.value }]
                    : tiers.map((tier, index) =>
                        tierIndex === index ? { ...tier, appliedStandard: this.form.value } : tier,
                      ),
                  (state.permitSectionsCompleted.MEASUREMENT_CO2_Applied_Standard ?? [false]).map((item, idx) =>
                    tierIndex === idx ? true : item,
                  ),
                  'MEASUREMENT_CO2_Applied_Standard',
                  state.permitSectionsCompleted?.MEASUREMENT_CO2_Category_Tier
                    ? {
                        MEASUREMENT_CO2_Category_Tier: state.permitSectionsCompleted?.MEASUREMENT_CO2_Category_Tier.map(
                          (item, idx) => (this.index() === idx ? false : item),
                        ),
                        MEASUREMENT_CO2: [false],
                      }
                    : {
                        MEASUREMENT_CO2_Category_Tier: (
                          (state.permit.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
                            ?.emissionPointCategoryAppliedTiers ?? [false]
                        )
                          .map((_, i) => MEASUREMENTCategoryTierStatus(state, i) === 'complete')
                          .map((tierStatus, idx) => (idx === this.index() ? false : tierStatus)),
                        MEASUREMENT_CO2: [false],
                      },
                ),
              ),
              this.pendingRequest.trackRequest(),
            ),
        ),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }

  private isNewAppliedStandard(tierIndex: number, tiers: MeasurementOfCO2EmissionPointCategoryAppliedTier[]) {
    return tierIndex === (tiers?.length || 0);
  }
}
