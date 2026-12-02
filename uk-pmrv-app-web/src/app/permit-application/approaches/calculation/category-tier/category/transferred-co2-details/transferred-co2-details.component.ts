import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { CALCULATIONCategoryTierStatus } from '@permit-application/approaches/calculation/calculation-status';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { CalculationOfCO2MonitoringApproach, CalculationSourceStreamCategoryAppliedTier } from 'pmrv-api';

@Component({
  selector: 'app-permit-calculation-transferred-co2-details',
  imports: [AsyncPipe, PermitTaskComponent, SharedModule],
  templateUrl: './transferred-co2-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationCategoryTransferredCo2DetailsComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));

  sourceStreamCategory$ = this.index$.pipe(
    switchMap((index) =>
      this.store.findTask('monitoringApproaches.CALCULATION_CO2').pipe(
        map((response) => {
          return response?.sourceStreamCategoryAppliedTiers?.[index]?.sourceStreamCategory;
        }),
      ),
    ),
  );

  onSubmit(form: UntypedFormGroup): void {
    const { next } = getPermitWizardStep('calculation', 'tranferred-co2-details', this.changing);
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    combineLatest([
      this.index$,
      this.store.findTask<CalculationSourceStreamCategoryAppliedTier[]>(
        'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
      ),
      this.store,
      this.route.data,
    ])
      .pipe(
        first(),
        switchMap(([index, tiers, state, data]) => {
          return this.store.postCategoryTask(data.taskKey, {
            ...state,
            permit: {
              ...state.permit,
              monitoringApproaches: {
                ...state.permit.monitoringApproaches,
                CALCULATION_CO2: {
                  ...state.permit.monitoringApproaches.CALCULATION_CO2,
                  sourceStreamCategoryAppliedTiers: tiers.map((tier, idx) =>
                    index === idx
                      ? {
                          ...tier,
                          sourceStreamCategory: {
                            ...tier.sourceStreamCategory,
                            transfer: {
                              ...tier.sourceStreamCategory.transfer,
                              installationDetailsType: form.controls.installationDetailsType.value,
                              ...(form.controls.installationDetailsType.value === 'INSTALLATION_EMITTER'
                                ? {
                                    installationEmitter: {
                                      emitterId: form.controls.emitterId.value,
                                      email: form.controls.email.value,
                                    },
                                  }
                                : {
                                    installationEmitter: null,
                                  }),
                              ...(form.controls.installationDetailsType.value === 'INSTALLATION_DETAILS'
                                ? {
                                    installationDetails: {
                                      city: form.controls.city.value,
                                      email: form.controls.email2.value,
                                      installationName: form.controls.installationName.value,
                                      line1: form.controls.line1.value,
                                      line2: form.controls?.line2.value,
                                      postcode: form.controls.postcode.value,
                                    },
                                  }
                                : {
                                    installationDetails: null,
                                  }),
                            },
                          },
                        }
                      : tier,
                  ),
                } as CalculationOfCO2MonitoringApproach,
              },
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              CALCULATION_CO2_Category:
                tiers && tiers[index]
                  ? state.permitSectionsCompleted.CALCULATION_CO2_Category.map((item, idx) =>
                      index === idx ? true : item,
                    )
                  : [...(state.permitSectionsCompleted.CALCULATION_CO2_Category ?? []), true],
              CALCULATION_CO2_Category_Tier: (
                (state.permitSectionsCompleted.CALCULATION_CO2_Category_Tier.length > 0
                  ? state.permitSectionsCompleted.CALCULATION_CO2_Category_Tier
                  : undefined) ??
                (tiers ?? [false]).map((_, i) => CALCULATIONCategoryTierStatus(state, i) === 'complete')
              ).map((tierStatus, idx) => (idx === index ? false : tierStatus)),
              ...(isReviewTask ? null : { CALCULATION_CO2: [false] }),
            },
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
