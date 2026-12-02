import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, first, map, switchMap, takeUntil, tap } from 'rxjs';

import { DestroySubject } from '@core/services/destroy-subject.service';
import {
  MeasurementCategoryAppliedTier,
  measurementStatusKeyToSubtaskNameMapper,
} from '@permit-application/approaches/measurement/category-tier/category-tier';
import { MEASUREMENTCategoryTierSubtaskStatus } from '@permit-application/approaches/measurement/measurement-status';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { EmissionPointCategoryNamePipe } from '@permit-application/shared/pipes/emission-point-category-name.pipe';
import { SourceStreamCategoryNamePipe } from '@permit-application/shared/pipes/source-stream-category-name.pipe';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import { LinkDirective, RadioComponent, RadioOptionComponent } from 'govuk-components';

import { CalculationNetCalorificValue } from 'pmrv-api';

import { PendingRequestService } from '../../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../../core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { CALCULATIONCategoryTierSubtaskStatus } from '../../calculation/calculation-status';
import {
  CalculationCategoryAppliedTier,
  calculationStatusKeyToSubtaskNameMapper,
} from '../../calculation/category-tier/category-tier';
import {
  PermitCalculationSharedTierContainerComponent,
  PermitCalculationSharedTierJustificationContainerComponent,
} from '../../calculation/category-tier/shared-components';
import { PermitApproachCategoryTierSubtaskNamePipe } from '../pipes/subtask-name.pipe';
import { getApproachTaskStatusKey, getCategoryTierStatusFn, getMaxTier } from '../tier.map';
import { entryStepProvider } from './entry-step.provider';

@Component({
  selector: 'app-permit-approach-category-tier-entry-step',
  imports: [
    AsyncPipe,
    EmissionPointCategoryNamePipe,
    LinkDirective,
    MonitoringApproachDescriptionPipe,
    PageHeadingComponent,
    PermitCalculationSharedTierContainerComponent,
    PermitCalculationSharedTierJustificationContainerComponent,
    PermitApproachCategoryTierSubtaskNamePipe,
    PermitTaskComponent,
    RadioComponent,
    RadioOptionComponent,
    RouterLink,
    SharedModule,
    SourceStreamCategoryNamePipe,
  ],
  templateUrl: './entry-step.component.html',
  providers: [entryStepProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApproachCategoryTierEntryStepComponent implements OnInit, PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  private readonly destroy$ = inject(DestroySubject);

  private readonly taskKey = this.route.snapshot.data.taskKey;
  private readonly initialExist = signal<boolean>(null);
  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  readonly statusKey: string = this.route.snapshot.data.statusKey;
  readonly categoryTierStatusKey: string = this.route.snapshot.data.categoryTierStatusKey;
  private readonly categoryAppliedTiers$ = this.store.findTask<
    CalculationCategoryAppliedTier[] & MeasurementCategoryAppliedTier[]
  >(this.taskKey);
  private readonly subtaskName =
    calculationStatusKeyToSubtaskNameMapper[this.statusKey] ?? measurementStatusKeyToSubtaskNameMapper[this.statusKey];
  readonly includeOneThirdRoute = this.route.snapshot.data.includeOneThirdRoute;
  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  readonly maxTier = getMaxTier(this.statusKey);
  readonly formValues = toSignal(this.form.valueChanges);
  readonly categoryAppliedTier = toSignal(this.categoryAppliedTiers$);
  readonly monitoringApproachType = this.statusKey.includes('MEASUREMENT_CO2') ? 'MEASUREMENT_CO2' : 'CALCULATION_CO2';

  readonly cannotStart$ = combineLatest([this.route.data, this.index$, this.store]).pipe(
    map(([data, index, state]) =>
      this.statusKey === 'MEASUREMENT_CO2_Biomass_Fraction'
        ? MEASUREMENTCategoryTierSubtaskStatus(state, data.statusKey, index) === 'cannot start yet'
        : CALCULATIONCategoryTierSubtaskStatus(state, data.statusKey, index) === 'cannot start yet',
    ),
  );

  ngOnInit(): void {
    this.manipulateGuardQuestionValidity();
    this.manipulateTierValidity();
    this.manipulateIsHighestRequiredTierValidity();
  }

  manipulateGuardQuestionValidity() {
    this.form
      .get('exist')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (this.initialExist() === null && value !== null) {
          this.initialExist.set(value);
        }

        if (value) {
          this.form.controls.tier.enable();
        } else {
          this.form.controls.tier.disable();
          this.form.controls.tier.patchValue(null);
        }
      });

    this.form.get('exist').updateValueAndValidity();
  }

  manipulateTierValidity() {
    this.form
      .get('tier')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value) {
          if (value === this.maxTier.value) {
            this.form.controls.isHighestRequiredTier.disable();
            this.form.controls.isHighestRequiredTier.patchValue(null);

            if (this.includeOneThirdRoute) {
              this.form.controls.oneThirdRule.enable();
            } else {
              this.form.controls.oneThirdRule.disable();
            }
          } else {
            this.form.controls.isHighestRequiredTier.enable();
            this.form.controls.oneThirdRule.disable();
            this.form.controls.oneThirdRule.patchValue(null);
          }
        } else {
          this.form.controls.isHighestRequiredTier.disable();
          this.form.controls.isHighestRequiredTier.patchValue(null);
          this.form.controls.oneThirdRule.disable();
          this.form.controls.oneThirdRule.patchValue(null);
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
            if (this.form.controls.justification.value?.includes('isTechnicallyInfeasible')) {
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

  onContinue(): void {
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    let sectionStatus: boolean;
    if (this.initialExist() === this.form.value.exist) {
      sectionStatus = this.form.value.exist === false ? true : this.changing ? true : false;
    } else {
      sectionStatus = this.form.value.exist === false ? true : false;
    }

    if (!this.form.dirty) {
      this.navigateNext();
    } else {
      combineLatest([this.index$, this.categoryAppliedTiers$, this.store])
        .pipe(
          first(),
          switchMap(([index, categoryAppliedTiers, state]) =>
            this.store.postTask(
              this.taskKey,
              this.buildData(categoryAppliedTiers, index),
              (state.permitSectionsCompleted[this.statusKey] ?? [false]).map((item, idx) =>
                index === idx ? sectionStatus : item,
              ),
              this.statusKey,
              state.permitSectionsCompleted?.[this.categoryTierStatusKey]
                ? {
                    [this.categoryTierStatusKey]: state.permitSectionsCompleted?.[this.categoryTierStatusKey].map(
                      (item, idx) => (index === idx ? false : item),
                    ),
                    ...(isReviewTask ? null : { [getApproachTaskStatusKey(this.categoryTierStatusKey)]: [false] }),
                  }
                : {
                    [this.categoryTierStatusKey]: (categoryAppliedTiers ?? [false])
                      .map((_, i) => getCategoryTierStatusFn(this.categoryTierStatusKey)(state, i) === 'complete')
                      .map((tierStatus, idx) => (idx === index ? false : tierStatus)),
                    ...(isReviewTask ? null : { [getApproachTaskStatusKey(this.categoryTierStatusKey)]: [false] }),
                  },
            ),
          ),
          switchMap(() => this.store),
          first(),
          tap((state) => {
            return this.store.setState({
              ...state,
              permitAttachments: {
                ...state.permitAttachments,
                ...(this.form.value?.files ?? [])
                  .concat(this.form.value?.oneThirdRuleFiles ?? [])
                  ?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
              },
            });
          }),
          this.pendingRequest.trackRequest(),
        )
        .subscribe(() => this.navigateNext());
    }
  }

  private buildData(
    categoryAppliedTiers: CalculationCategoryAppliedTier[],
    index: number,
  ): CalculationCategoryAppliedTier[] {
    const { exist, tier, isHighestRequiredTier } = this.form.value as CalculationNetCalorificValue;
    const { justification, files, technicalInfeasibilityExplanation } = this.form.value;

    return categoryAppliedTiers.map((item, idx) =>
      idx === index
        ? {
            ...item,
            [this.subtaskName]: {
              ...(this.form.value.exist ? item[this.subtaskName] : null),
              exist,
              tier,
              isHighestRequiredTier,
              ...(isHighestRequiredTier !== false
                ? {
                    noHighestRequiredTierJustification: null,
                  }
                : {
                    noHighestRequiredTierJustification: {
                      isCostUnreasonable: justification.includes('isCostUnreasonable'),
                      isTechnicallyInfeasible: justification.includes('isTechnicallyInfeasible'),
                      technicalInfeasibilityExplanation,
                      files: files?.map((file) => file.uuid),
                    },
                  }),
              ...(tier === 'TIER_3' && this.includeOneThirdRoute
                ? {
                    oneThirdRule: this.form.value.oneThirdRule,
                    oneThirdRuleFiles: this.form.value.oneThirdRuleFiles?.map((file) => file.uuid),
                  }
                : { oneThirdRule: undefined, oneThirdRuleFiles: undefined }),
            },
          }
        : item,
    );
  }

  private navigateNext(): void {
    let nextStep: string;
    const defaultValuePath = this.monitoringApproachType === 'CALCULATION_CO2' ? './default-value' : '../default-value';

    if (this.initialExist() === this.form.value.exist) {
      nextStep = this.form.value.exist ? (this.changing ? '../' : defaultValuePath) : '../';
    } else {
      nextStep = this.form.value.exist ? defaultValuePath : '../';
    }

    this.router.navigate([nextStep], { relativeTo: this.route });
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }
}
