import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { MEASUREMENTCategoryTierStatus } from '@permit-application/approaches/measurement/measurement-status';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { MeasurementOfCO2EmissionPointCategoryAppliedTier, MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

@Component({
  selector: 'app-permit-measurement-transferred-co2-details',
  imports: [PermitTaskComponent, SharedModule],
  template: `
    <app-permit-task returnLink="../../../" returnLinkSubtext="Measurement CO2">
      <div class="govuk-grid-row">
        <div class="govuk-grid-column-three-quarters">
          <app-transfer-details-template
            (formSubmit)="onSubmit($event)"
            [transfer]="(emissionPointCategory$ | async)?.transfer"
            [isEditable]="store.isEditable$ | async"
            [heading]="
              (emissionPointCategory$ | async)?.transfer?.transferDirection === 'RECEIVED_FROM_ANOTHER_INSTALLATION'
                ? 'Provide details of the installation you received the emissions from'
                : 'Provide details of the installation you exported the emissions to'
            "
            submitText="Continue"></app-transfer-details-template>
        </div>
      </div>
    </app-permit-task>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementTransferredCo2DetailsComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));

  readonly emissionPointCategory$ = this.index$.pipe(
    switchMap((index) =>
      this.store.findTask('monitoringApproaches.MEASUREMENT_CO2').pipe(
        map((response) => {
          return response?.emissionPointCategoryAppliedTiers?.[index]?.emissionPointCategory;
        }),
      ),
    ),
  );

  onSubmit(form: UntypedFormGroup): void {
    const { next } = getPermitWizardStep('measurement', 'tranferred-co2-details', this.changing);

    combineLatest([
      this.index$,
      this.store.findTask<MeasurementOfCO2EmissionPointCategoryAppliedTier[]>(
        'monitoringApproaches.MEASUREMENT_CO2.emissionPointCategoryAppliedTiers',
      ),
      this.store,
      this.route.data,
    ])
      .pipe(
        first(),
        switchMap(([index, tiers, state, data]) =>
          this.store.postCategoryTask(data.taskKey, {
            ...state,
            permit: {
              ...state.permit,
              monitoringApproaches: {
                ...state.permit.monitoringApproaches,
                MEASUREMENT_CO2: {
                  ...state.permit.monitoringApproaches.MEASUREMENT_CO2,
                  emissionPointCategoryAppliedTiers: tiers.map((tier, idx) =>
                    index === idx
                      ? {
                          ...tier,
                          emissionPointCategory: {
                            ...tier.emissionPointCategory,
                            transfer: {
                              ...tier.emissionPointCategory.transfer,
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
                } as MeasurementOfCO2MonitoringApproach,
              },
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              MEASUREMENT_CO2_Category:
                tiers && tiers[index]
                  ? state.permitSectionsCompleted.MEASUREMENT_CO2_Category.map((item, idx) =>
                      index === idx ? true : item,
                    )
                  : [...(state.permitSectionsCompleted.MEASUREMENT_CO2_Category ?? []), true],
              MEASUREMENT_CO2_Category_Tier: (
                state.permitSectionsCompleted.MEASUREMENT_CO2_Category_Tier ??
                (tiers ?? []).map((_, i) => MEASUREMENTCategoryTierStatus(state, i) === 'complete')
              ).map((tierStatus, idx) => (idx === index ? false : tierStatus)),
              MEASUREMENT_CO2: [false],
            },
          }),
        ),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
