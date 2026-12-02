import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, first, map, Observable, startWith, switchMap, takeUntil, tap } from 'rxjs';

import { ApproachTaskPipe } from '@permit-application/approaches/approach-task.pipe';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { MeasurementDeviceOrMethodNamePipe } from '@permit-application/shared/pipes/measurement-devices-or-methods-name.pipe';
import { MeteringUncertaintyNamePipe } from '@permit-application/shared/pipes/metering-uncertainty-name.pipe';
import { SourceStreamCategoryNamePipe } from '@permit-application/shared/pipes/source-stream-category-name.pipe';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { getPermitWizardStep, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import {
  CheckboxComponent,
  CheckboxesComponent,
  ConditionalContentDirective,
  LinkDirective,
  RadioComponent,
  RadioOptionComponent,
} from 'govuk-components';

import { CalculationActivityData, CalculationSourceStreamCategoryAppliedTier } from 'pmrv-api';

import { PendingRequestService } from '../../../../../core/guards/pending-request.service';
import { DestroySubject } from '../../../../../core/services/destroy-subject.service';
import { PERMIT_TASK_FORM } from '../../../../shared/permit-task-form.token';
import { CALCULATIONCategoryTierStatus, CALCULATIONCategoryTierSubtaskStatus } from '../../calculation-status';
import { activityDataFormProvider } from './activity-data-form.provider';

@Component({
  selector: 'app-permit-calculation-activity-data',
  imports: [
    ApproachTaskPipe,
    AsyncPipe,
    CheckboxComponent,
    CheckboxesComponent,
    ConditionalContentDirective,
    LinkDirective,
    MeasurementDeviceOrMethodNamePipe,
    MeteringUncertaintyNamePipe,
    MonitoringApproachDescriptionPipe,
    NgFor,
    NgIf,
    PageHeadingComponent,
    PermitTaskComponent,
    RadioComponent,
    RadioOptionComponent,
    RouterLink,
    SharedModule,
    SourceStreamCategoryNamePipe,
    TaskPipe,
  ],
  templateUrl: './activity-data.component.html',
  providers: [activityDataFormProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationActivityDataComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  private readonly destroy$ = inject(DestroySubject);

  private readonly formChanges$ = this.form.valueChanges;
  readonly formChanged = toSignal(this.formChanges$);

  index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  cannotStart$ = combineLatest([this.route.data, this.index$, this.store]).pipe(
    map(
      ([data, index, state]) =>
        CALCULATIONCategoryTierSubtaskStatus(state, data.statusKey, index) === 'cannot start yet',
    ),
  );
  task$ = this.store.findTask<CalculationSourceStreamCategoryAppliedTier[]>(
    'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
  );

  isFileUploaded$: Observable<boolean> = this.form.get('files').valueChanges.pipe(
    startWith(this.form.get('files').value),
    map((value) => value?.length > 0),
  );

  uncertaintyOptions: CalculationActivityData['uncertainty'][] = [
    'LESS_OR_EQUAL_1_5',
    'LESS_OR_EQUAL_2_5',
    'LESS_OR_EQUAL_5_0',
    'LESS_OR_EQUAL_7_5',
    'LESS_OR_EQUAL_10_0',
    'LESS_OR_EQUAL_12_5',
    'LESS_OR_EQUAL_15_0',
    'LESS_OR_EQUAL_17_5',
    'N_A',
  ];

  ngOnInit(): void {
    this.manipulateTierValidity();
    this.manipulateIsHighestRequiredTierValidity();
  }

  manipulateTierValidity() {
    this.form
      .get('tier')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value: CalculationActivityData['tier']) => {
        if (value) {
          if (value === 'TIER_4') {
            this.form.controls.isHighestRequiredTier.disable();
            this.form.controls.isHighestRequiredTier.patchValue(null);
          } else {
            this.form.controls.isHighestRequiredTier.enable();
          }
        } else {
          this.form.controls.isHighestRequiredTier.disable();
        }
      });
    this.form.get('tier').updateValueAndValidity();
  }

  manipulateIsHighestRequiredTierValidity() {
    this.form
      .get('isHighestRequiredTier')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value: CalculationActivityData['isHighestRequiredTier']) => {
        if (value !== null && this.form.controls.isHighestRequiredTier.enabled) {
          if (value) {
            this.form.controls.justification.disable();
            this.form.controls.technicalInfeasibilityExplanation.disable();
          } else {
            this.form.controls.justification.enable();
            if (this.form.controls.justification.value?.includes('isTechnicallyInfeasible')) {
              this.form.controls.technicalInfeasibilityExplanation.enable();
            } else {
              this.form.controls.technicalInfeasibilityExplanation.disable();
            }
          }
        } else {
          this.form.controls.justification.disable();
          this.form.controls.technicalInfeasibilityExplanation.disable();
        }
      });
    this.form.get('isHighestRequiredTier').updateValueAndValidity();
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }

  onContinue() {
    const { next } = getPermitWizardStep('calculation', 'activity-data');
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    combineLatest([this.index$, this.task$, this.route.data, this.store])
      .pipe(
        first(),
        switchMap(([index, tiers, data, state]) =>
          this.store.postTask(
            data.taskKey,
            tiers.map((item, idx) => {
              const isHighestRequiredTier = this.form.value.isHighestRequiredTier;

              return idx === index
                ? {
                    ...item,
                    activityData: {
                      ...item.activityData,
                      measurementDevicesOrMethods: this.form.value.measurementDevicesOrMethods,
                      uncertainty: this.form.value.uncertainty,
                      tier: this.form.value.tier,
                      isHighestRequiredTier,
                      ...(isHighestRequiredTier !== false
                        ? {
                            noHighestRequiredTierJustification: null,
                          }
                        : {
                            noHighestRequiredTierJustification: {
                              isCostUnreasonable: this.form.value.justification.includes('isCostUnreasonable'),
                              isTechnicallyInfeasible:
                                this.form.value.justification.includes('isTechnicallyInfeasible'),
                              technicalInfeasibilityExplanation: this.form.value.technicalInfeasibilityExplanation,
                              files: this.form.value.files?.map((file) => file.uuid),
                            },
                          }),
                    },
                  }
                : item;
            }),
            state.permitSectionsCompleted[data.statusKey].map((item, idx) => (index === idx ? true : item)),
            data.statusKey,
            state.permitSectionsCompleted?.CALCULATION_CO2_Category_Tier
              ? {
                  CALCULATION_CO2_Category_Tier: state.permitSectionsCompleted?.CALCULATION_CO2_Category_Tier.map(
                    (item, idx) => (index === idx ? false : item),
                  ),
                  ...(isReviewTask ? null : { CALCULATION_CO2: [false] }),
                }
              : {
                  CALCULATION_CO2_Category_Tier: (tiers ?? [false])
                    .map((_, i) => CALCULATIONCategoryTierStatus(state, i) === 'complete')
                    .map((tierStatus, idx) => (idx === index ? false : tierStatus)),
                  ...(isReviewTask ? null : { CALCULATION_CO2: [false] }),
                },
          ),
        ),
        switchMap(() => this.store),
        first(),
        tap((state) =>
          this.store.setState({
            ...state,
            permitAttachments: {
              ...state.permitAttachments,
              ...this.form.value.files?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
            },
          }),
        ),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
