import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap, takeUntil } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { DestroySubject } from '@core/services/destroy-subject.service';
import { PermitCalculationSharedTierJustificationContainerComponent } from '@permit-application/approaches/calculation/category-tier/shared-components';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { EmissionPointCategoryNamePipe } from '@permit-application/shared/pipes/emission-point-category-name.pipe';
import { MeasurementDeviceOrMethodNamePipe } from '@permit-application/shared/pipes/measurement-devices-or-methods-name.pipe';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { StatusKey, TaskKey } from '@permit-application/shared/types/permit-task.type';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import {
  ConditionalContentDirective,
  RadioComponent,
  RadioOptionComponent,
  TextInputComponent,
} from 'govuk-components';

import { MeasurementOfCO2MonitoringApproach, MeasurementOfN2OMeasuredEmissions } from 'pmrv-api';

import { MEASUREMENTCategoryTierStatus } from '../../measurement-status';
import { measurementEmissionsFormProvider } from './emissions-form.provider';

@Component({
  selector: 'app-permit-measurement-category-tier-emissions',
  imports: [
    AsyncPipe,
    ConditionalContentDirective,
    EmissionPointCategoryNamePipe,
    MeasurementDeviceOrMethodNamePipe,
    MonitoringApproachDescriptionPipe,
    PermitCalculationSharedTierJustificationContainerComponent,
    PermitTaskComponent,
    RadioComponent,
    RadioOptionComponent,
    SharedModule,
    TaskPipe,
    TextInputComponent,
  ],
  templateUrl: './emissions.component.html',
  providers: [measurementEmissionsFormProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementCategoryTierEmissionsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  private readonly destroy$ = inject(DestroySubject);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  readonly state = toSignal(this.store);
  readonly index = toSignal(this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index')))));
  readonly formValues = toSignal(this.form.valueChanges);
  readonly categoryAppliedTier = computed(
    () =>
      (this.state().permit.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
        ?.emissionPointCategoryAppliedTiers?.[this.index()],
  );

  readonly typeOptions: { value: MeasurementOfN2OMeasuredEmissions['samplingFrequency']; label: string }[] = [
    { value: 'CONTINUOUS', label: 'Continuous' },
    { value: 'DAILY', label: 'Daily' },
    { value: 'WEEKLY', label: 'Weekly' },
    { value: 'MONTHLY', label: 'Monthly' },
    { value: 'BI_ANNUALLY', label: 'Bi annually' },
    { value: 'ANNUALLY', label: 'Annually' },
  ];

  ngOnInit(): void {
    this.manipulateTierValidity();
    this.manipulateIsHighestRequiredTierValidity();
  }

  manipulateTierValidity() {
    this.form
      .get('tier')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value) {
          if (value === 'TIER_4') {
            this.form.controls.isHighestRequiredTier.disable();
            this.form.controls.isHighestRequiredTier.patchValue(null);
          } else {
            this.form.controls.isHighestRequiredTier.enable();
          }
        } else {
          this.form.controls.isHighestRequiredTier.disable();
          this.form.controls.isHighestRequiredTier.patchValue(null);
        }
      });

    this.form.get('tier').updateValueAndValidity();
  }

  manipulateIsHighestRequiredTierValidity() {
    this.form
      .get('isHighestRequiredTier')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value !== null && this.form.controls.isHighestRequiredTier.enabled) {
          if (value) {
            this.form.controls.justification.disable();
            this.form.controls.technicalInfeasibilityExplanation.disable();
            this.form.controls.files.disable();
          } else {
            this.form.controls.justification.enable();
            if (this.form.controls.justification.value.includes('isTechnicallyInfeasible')) {
              this.form.controls.technicalInfeasibilityExplanation.enable();
            } else {
              this.form.controls.technicalInfeasibilityExplanation.disable();
            }
            this.form.controls.files.enable();
          }
        } else {
          this.form.controls.justification.disable();
          this.form.controls.technicalInfeasibilityExplanation.disable();
          this.form.controls.files.disable();
        }
      });

    this.form.get('isHighestRequiredTier').updateValueAndValidity();
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }

  onContinue(): void {
    const { next } = getPermitWizardStep('measurement', 'emissions', this.changing);

    if (!this.form.dirty) {
      this.router.navigate([next], { relativeTo: this.route });
    } else {
      this.store
        .pipe(
          first(),
          switchMap((state) =>
            this.store.postTask(
              `monitoringApproaches.MEASUREMENT_CO2.emissionPointCategoryAppliedTiers` as TaskKey,
              (
                state.permit.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach
              )?.emissionPointCategoryAppliedTiers.map((item, idx) =>
                idx === this.index()
                  ? {
                      ...item,
                      measuredEmissions: {
                        ...(this.form.value.isHighestRequiredTier === false ? item.measuredEmissions : null),
                        measurementDevicesOrMethods: this.form.value.measurementDevicesOrMethods,
                        samplingFrequency: this.form.value.samplingFrequency,
                        tier: this.form.value.tier,
                        otherSamplingFrequency: this.form.value.otherSamplingFrequency,
                        isHighestRequiredTier: this.form.value.isHighestRequiredTier,
                        ...(this.form.value.isHighestRequiredTier === false
                          ? {
                              noHighestRequiredTierJustification: {
                                isCostUnreasonable: this.form.value.justification.includes('isCostUnreasonable'),
                                isTechnicallyInfeasible:
                                  this.form.value.justification.includes('isTechnicallyInfeasible'),
                                technicalInfeasibilityExplanation: this.form.value.technicalInfeasibilityExplanation,
                                files: this.form.value.files?.map((file: any) => file.uuid),
                              },
                            }
                          : null),
                      },
                    }
                  : item,
              ),
              (state.permitSectionsCompleted.MEASUREMENT_CO2_Measured_Emissions ?? [false]).map((item, idx) =>
                this.index() === idx ? true : item,
              ),
              `MEASUREMENT_CO2_Measured_Emissions` as StatusKey,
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
        )
        .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
    }
  }
}
