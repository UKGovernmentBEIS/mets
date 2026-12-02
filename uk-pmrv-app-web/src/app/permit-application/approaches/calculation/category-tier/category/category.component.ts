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
import { reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { CategoryTypeNamePipe } from '@shared/pipes/category-type-name.pipe';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import {
  ConditionalContentDirective,
  RadioComponent,
  RadioOptionComponent,
  SelectComponent,
  TextInputComponent,
} from 'govuk-components';

import {
  CalculationOfCO2MonitoringApproach,
  CalculationSourceStreamCategory,
  CalculationSourceStreamCategoryAppliedTier,
} from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../../shared/permit-task-form.token';
import { CALCULATIONCategoryTierStatus } from '../../calculation-status';
import { categoryFormProvider } from './category-form.provider';

@Component({
  selector: 'app-permit-calculation-category',
  imports: [
    AsyncPipe,
    CategoryTypeNamePipe,
    ConditionalContentDirective,
    MonitoringApproachDescriptionPipe,
    PermitTaskComponent,
    RadioComponent,
    RadioOptionComponent,
    SelectComponent,
    SharedModule,
    TaskPipe,
    TextInputComponent,
  ],
  templateUrl: './category.component.html',
  providers: [categoryFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationCategoryComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly approachTaskPipe = inject(ApproachTaskPipe);

  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;
  private readonly initialEntryAccountingForTransfer = signal<boolean>(null);
  private readonly index = toSignal(this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index')))));

  readonly hasTransfer$ = this.store.pipe(
    map((state) => {
      const calculation = state.permit?.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach;

      this.initialEntryAccountingForTransfer.set(
        !!calculation?.sourceStreamCategoryAppliedTiers?.[this.index()]?.sourceStreamCategory?.transfer
          ?.entryAccountingForTransfer,
      );
      return calculation?.hasTransfer;
    }),
  );
  calculationMethodOptions = [
    {
      label: 'Standard calculation',
      value: 'STANDARD',
      hint: 'Where total CO2 is determined solely by calculating activity data (amount of a fuel or material used) alongside other relevant calculation parameters',
    },
    {
      label: 'Mass balance',
      value: 'MASS_BALANCE',
      hint: 'Where total CO2 is determined by considering the amount of a fuel or material before and after some process has occurred to release CO2',
    },
  ];
  categoryTypeOptions: CalculationSourceStreamCategory['categoryType'][] = ['MAJOR', 'MINOR', 'DE_MINIMIS', 'MARGINAL'];

  onSubmit(): void {
    const index = this.index();
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    combineLatest([
      this.store.findTask<CalculationSourceStreamCategoryAppliedTier[]>(
        'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
      ),
      this.store,
      this.route.data,
    ])
      .pipe(
        first(),
        switchMap(([tiers, state, data]) => {
          const sourceStreamCategoryAppliedTiers = (
            tiers && tiers[index]
              ? tiers.map((tier, idx) =>
                  index === idx
                    ? {
                        ...tier,
                        sourceStreamCategory: {
                          annualEmittedCO2Tonnes: this.form.controls.annualEmittedCO2Tonnes.value.toString(),
                          calculationMethod: this.form.controls.calculationMethod.value,
                          categoryType: this.form.controls.categoryType.value,
                          emissionSources: this.form.controls.emissionSources.value,
                          sourceStream: this.form.controls.sourceStream.value,
                          ...((
                            this.store.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
                          )?.hasTransfer
                            ? {
                                transfer: {
                                  ...(this.form.controls.entryAccountingForTransfer.value
                                    ? tier.sourceStreamCategory?.transfer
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
                    sourceStreamCategory: {
                      annualEmittedCO2Tonnes: this.form.controls.annualEmittedCO2Tonnes.value.toString(),
                      calculationMethod: this.form.controls.calculationMethod.value,
                      categoryType: this.form.controls.categoryType.value,
                      emissionSources: this.form.controls.emissionSources.value,
                      sourceStream: this.form.controls.sourceStream.value,
                      ...((this.store.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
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
                ]
          ) as CalculationSourceStreamCategoryAppliedTier[];

          return this.store.postCategoryTask(data.taskKey, {
            ...state,
            permit: {
              ...state.permit,
              monitoringApproaches: {
                ...state.permit.monitoringApproaches,
                CALCULATION_CO2: {
                  ...state.permit.monitoringApproaches.CALCULATION_CO2,
                  sourceStreamCategoryAppliedTiers,
                } as CalculationOfCO2MonitoringApproach,
              },
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              CALCULATION_CO2_Category:
                tiers && tiers[index]
                  ? state.permitSectionsCompleted.CALCULATION_CO2_Category.map((item, idx) => {
                      if (index === idx) {
                        if (
                          this.changing &&
                          (this.store.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
                            ?.hasTransfer
                        ) {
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
                    })
                  : [
                      ...(state.permitSectionsCompleted.CALCULATION_CO2_Category ?? []),
                      !this.form.controls.entryAccountingForTransfer.value,
                    ],
              CALCULATION_CO2_Category_Tier: (sourceStreamCategoryAppliedTiers ?? [false])
                .map((_, i) => CALCULATIONCategoryTierStatus(state, i) === 'complete')
                .map((tierStatus, idx) => (idx === index ? false : tierStatus)),
              ...(isReviewTask ? null : { CALCULATION_CO2: [false] }),

              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Activity_Data'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Calorific'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Emission_Factor'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Oxidation_Factor'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Carbon_Content'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Conversion_Factor'),
              ...this.buildPermitSectionCompletedFactor(state, tiers, index, 'CALCULATION_CO2_Biomass_Fraction'),
            },
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() =>
        this.router.navigate(['./tranferred-co2-details'], { relativeTo: this.route, state: { notification: true } }),
      );
  }

  private applySubtaskStatus(
    tiers: CalculationSourceStreamCategoryAppliedTier[],
    index: number,
    status: boolean[],
  ): boolean[] {
    return tiers && tiers[index] ? status : [...(status ?? []), false];
  }

  private buildPermitSectionCompletedFactor(
    state: PermitApplicationState,
    tiers: CalculationSourceStreamCategoryAppliedTier[],
    index: number,
    factor: string,
  ) {
    return {
      [factor]: this.applySubtaskStatus(tiers, index, state.permitSectionsCompleted[factor]),
    };
  }
}
