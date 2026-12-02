import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { ApproachTaskPipe } from '@permit-application/approaches/approach-task.pipe';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { CategoryTypeNamePipe } from '@shared/pipes/category-type-name.pipe';
import { SourceStreamDescriptionPipe } from '@shared/pipes/source-streams-description.pipe';
import { SharedModule } from '@shared/shared.module';

import { RadioComponent, RadioOptionComponent } from 'govuk-components';

import {
  MeasurementOfCO2EmissionPointCategory,
  MeasurementOfCO2EmissionPointCategoryAppliedTier,
  MeasurementOfCO2MonitoringApproach,
} from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../../shared/permit-task-form.token';
import { MEASUREMENTCategoryTierStatus } from '../../measurement-status';
import { categoryFormProvider } from './category-form.provider';

@Component({
  selector: 'app-permit-measurement-category',
  imports: [
    AsyncPipe,
    CategoryTypeNamePipe,
    PermitTaskComponent,
    RadioComponent,
    RadioOptionComponent,
    SharedModule,
    SourceStreamDescriptionPipe,
    TaskPipe,
  ],
  templateUrl: './category.component.html',
  providers: [categoryFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementCategoryComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  private readonly approachTaskPipe = inject(ApproachTaskPipe);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  private readonly initialEntryAccountingForTransfer = signal<boolean>(null);
  private readonly index = toSignal(this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index')))));

  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  readonly categoryTypeOptions: MeasurementOfCO2EmissionPointCategory['categoryType'][] = [
    'MAJOR',
    'MINOR',
    'DE_MINIMIS',
    'MARGINAL',
  ];
  readonly emissionPoint$ = this.index$.pipe(
    switchMap((index) =>
      this.approachTaskPipe.transform('MEASUREMENT_CO2').pipe(
        map((response) => {
          return response?.emissionPointCategoryAppliedTiers?.[index]?.emissionPointCategory.emissionPoint;
        }),
      ),
    ),
  );
  readonly hasTransfer$ = this.store.pipe(
    map((state) => {
      const measurement = state.permit?.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach;

      this.initialEntryAccountingForTransfer.set(
        !!measurement?.emissionPointCategoryAppliedTiers?.[this.index()]?.emissionPointCategory?.transfer
          ?.entryAccountingForTransfer,
      );
      return measurement?.hasTransfer;
    }),
  );

  onSubmit(): void {
    const { next } = getPermitWizardStep(
      'measurement',
      'category',
      this.changing,
      this.form.controls.entryAccountingForTransfer.value,
    );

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
        switchMap(([index, tiers, state, data]) => {
          const emissionPointCategoryAppliedTiers =
            tiers && tiers[index]
              ? tiers.map((tier, idx) =>
                  index === idx
                    ? {
                        ...tier,
                        emissionPointCategory: {
                          sourceStreams: this.form.controls.sourceStreams.value,
                          emissionSources: this.form.controls.emissionSources.value,
                          emissionPoint: this.form.controls.emissionPoint.value,
                          annualEmittedCO2Tonnes: this.form.controls.annualEmittedCO2Tonnes.value.toString(),
                          categoryType: this.form.controls.categoryType.value,
                          ...((
                            this.store.permit.monitoringApproaches.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach
                          )?.hasTransfer
                            ? {
                                transfer: {
                                  ...(this.form.controls.entryAccountingForTransfer.value
                                    ? tier.emissionPointCategory?.transfer
                                    : {}),
                                  transferType: 'TRANSFER_CO2',
                                  entryAccountingForTransfer: this.form.controls.entryAccountingForTransfer.value,
                                  transferDirection: this.form.controls.entryAccountingForTransfer.value
                                    ? this.form.controls.transferDirection.value
                                    : null,
                                },
                              }
                            : {}),
                        },
                      }
                    : tier,
                )
              : [
                  ...(tiers ?? []),
                  {
                    emissionPointCategory: {
                      sourceStreams: this.form.controls.sourceStreams.value,
                      emissionSources: this.form.controls.emissionSources.value,
                      emissionPoint: this.form.controls.emissionPoint.value,
                      annualEmittedCO2Tonnes: this.form.controls.annualEmittedCO2Tonnes.value.toString(),
                      categoryType: this.form.controls.categoryType.value,
                      ...((this.store.permit.monitoringApproaches.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
                        ?.hasTransfer
                        ? {
                            transfer: {
                              transferType: 'TRANSFER_CO2',
                              entryAccountingForTransfer: this.form.controls.entryAccountingForTransfer.value,
                              transferDirection: this.form.controls.entryAccountingForTransfer.value
                                ? this.form.controls.transferDirection.value
                                : null,
                            },
                          }
                        : {}),
                    },
                  },
                ];

          return this.store.postCategoryTask(data.taskKey, {
            ...state,
            permit: {
              ...state.permit,
              monitoringApproaches: {
                ...state.permit.monitoringApproaches,
                MEASUREMENT_CO2: {
                  ...state.permit.monitoringApproaches.MEASUREMENT_CO2,
                  emissionPointCategoryAppliedTiers,
                } as MeasurementOfCO2MonitoringApproach,
              },
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              MEASUREMENT_CO2_Category:
                tiers && tiers[index]
                  ? (state.permitSectionsCompleted.MEASUREMENT_CO2_Category ?? (tiers ?? []).map(() => false)).map(
                      (item, idx) => {
                        if (index === idx) {
                          if (this.changing) {
                            if (
                              this.initialEntryAccountingForTransfer() ===
                              this.form.controls.entryAccountingForTransfer.value
                            ) {
                              return item;
                            } else {
                              return !!this.initialEntryAccountingForTransfer();
                            }
                          } else {
                            return !this.form.controls.entryAccountingForTransfer.value;
                          }
                        } else return item;
                      },
                    )
                  : [
                      ...(state.permitSectionsCompleted.MEASUREMENT_CO2_Category ?? []),
                      !this.form.controls.entryAccountingForTransfer.value,
                    ],
              MEASUREMENT_CO2_Category_Tier: (emissionPointCategoryAppliedTiers ?? [false])
                .map((_, i) => MEASUREMENTCategoryTierStatus(state, i) === 'complete')
                .map((tierStatus, idx) => (idx === index ? false : tierStatus)),
              MEASUREMENT_CO2: [false],
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'MEASUREMENT_CO2_Measured_Emissions'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'MEASUREMENT_CO2_Applied_Standard'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'MEASUREMENT_CO2_Biomass_Fraction'),
            },
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => {
        this.router.navigate([next], { relativeTo: this.route });
      });
  }

  private applySubtaskStatus(
    tiers: MeasurementOfCO2EmissionPointCategoryAppliedTier[],
    index: number,
    status: boolean[],
  ): boolean[] {
    return tiers && tiers[index] ? status : [...(status ?? []), false];
  }

  private buildPermitSectionCompletedFactor(
    state: PermitApplicationState,
    tiers: MeasurementOfCO2EmissionPointCategoryAppliedTier[],
    index: number,
    factor: string,
  ) {
    return {
      [factor]: this.applySubtaskStatus(tiers, index, state.permitSectionsCompleted[factor]),
    };
  }
}
