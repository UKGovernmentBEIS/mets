import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap, takeUntil } from 'rxjs';

import { DestroySubject } from '@core/services/destroy-subject.service';
import { measurementStatusKeyToSubtaskNameMapper } from '@permit-application/approaches/measurement/category-tier/category-tier';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { EmissionPointCategoryNamePipe } from '@permit-application/shared/pipes/emission-point-category-name.pipe';
import { SourceStreamCategoryNamePipe } from '@permit-application/shared/pipes/source-stream-category-name.pipe';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { originalOrder } from '@shared/keyvalue-order';
import { SharedModule } from '@shared/shared.module';

import {
  ConditionalContentDirective,
  RadioComponent,
  RadioOptionComponent,
  TextInputComponent,
} from 'govuk-components';

import { PendingRequestService } from '../../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../../core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import {
  CalculationCategoryAppliedTier,
  calculationStatusKeyToSubtaskNameMapper,
} from '../../calculation/category-tier/category-tier';
import { referenceMap } from '../default-value.map';
import { PermitApproachCategoryTierSubtaskNamePipe } from '../pipes/subtask-name.pipe';
import { getApproachTaskStatusKey, getCategoryTierStatusFn } from '../tier.map';
import { defaultValueProvider } from './default-value.provider';

@Component({
  selector: 'app-permit-approach-category-tier-default-value',
  imports: [
    AsyncPipe,
    CommonModule,
    ConditionalContentDirective,
    EmissionPointCategoryNamePipe,
    PermitApproachCategoryTierSubtaskNamePipe,
    PermitTaskComponent,
    RadioComponent,
    RadioOptionComponent,
    SharedModule,
    SourceStreamCategoryNamePipe,
    TextInputComponent,
  ],
  templateUrl: './default-value.component.html',
  providers: [defaultValueProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApproachCategoryTierDefaultValueComponent implements OnInit, PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  private readonly destroy$ = inject(DestroySubject);

  private readonly taskKey = this.route.snapshot.data.taskKey;
  private readonly categoryAppliedTiers$ = this.store.findTask<CalculationCategoryAppliedTier[]>(this.taskKey);
  private readonly initialDefaultValueApplied = signal<boolean>(null);
  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  readonly statusKey = this.route.snapshot.data.statusKey;
  readonly categoryTierStatusKey: string = this.route.snapshot.data.categoryTierStatusKey;
  private readonly subtaskName =
    calculationStatusKeyToSubtaskNameMapper[this.statusKey] ?? measurementStatusKeyToSubtaskNameMapper[this.statusKey];
  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  readonly formValues = toSignal(this.form.valueChanges);
  readonly originalOrder = originalOrder;
  readonly categoryAppliedTier = toSignal(this.categoryAppliedTiers$);
  readonly monitoringApproachType = this.statusKey.includes('MEASUREMENT_CO2') ? 'MEASUREMENT_CO2' : 'CALCULATION_CO2';

  readonly referenceMap = Object.keys(referenceMap[this.statusKey])
    .filter((key) => key !== 'OTHER')
    .reduce((result, key) => ({ ...result, [key]: referenceMap[this.statusKey][key] }), {});

  ngOnInit(): void {
    this.manipulateGuardQuestionValidity();
  }

  manipulateGuardQuestionValidity() {
    this.form
      .get('defaultValueApplied')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (this.initialDefaultValueApplied() === null && value !== null) {
          this.initialDefaultValueApplied.set(value);
        }

        if (value) {
          this.form.controls.type.enable();
        } else {
          this.form.controls.type.disable();
          this.form.controls.type.patchValue(null);
          this.form.controls.otherTypeDetails.disable();
          this.form.controls.otherTypeDetails.patchValue(null);
          this.form.controls.defaultValue.patchValue(null);
        }
      });

    this.form.get('defaultValueApplied').updateValueAndValidity();
  }

  onContinue(): void {
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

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
              state.permitSectionsCompleted[this.statusKey].map((item, idx) =>
                index === idx ? (this.changing ?? false) : item,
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
          this.pendingRequest.trackRequest(),
        )
        .subscribe(() => this.navigateNext());
    }
  }

  private buildData(
    categoryAppliedTiers: CalculationCategoryAppliedTier[],
    index: number,
  ): CalculationCategoryAppliedTier[] {
    const { defaultValueApplied, type, otherTypeDetails, defaultValue } = this.form.value;

    return categoryAppliedTiers.map((item, idx) =>
      idx === index
        ? {
            ...item,
            [this.subtaskName]: {
              exist: item?.[this.subtaskName].exist,
              tier: item?.[this.subtaskName]?.tier,
              ...(item?.[this.subtaskName]?.isHighestRequiredTier !== undefined
                ? { isHighestRequiredTier: item?.[this.subtaskName].isHighestRequiredTier }
                : null),
              ...(item?.[this.subtaskName]?.oneThirdRule !== undefined
                ? { oneThirdRule: item?.[this.subtaskName].oneThirdRule }
                : null),
              ...(item?.[this.subtaskName]?.oneThirdRuleFiles
                ? { oneThirdRuleFiles: item?.[this.subtaskName].oneThirdRuleFiles }
                : null),
              ...(item?.[this.subtaskName]?.noHighestRequiredTierJustification
                ? { noHighestRequiredTierJustification: item?.[this.subtaskName].noHighestRequiredTierJustification }
                : null),
              defaultValueApplied,
              ...(defaultValueApplied ? { standardReferenceSource: { type, otherTypeDetails, defaultValue } } : null),
              ...(item?.[this.subtaskName]?.analysisMethodUsed !== undefined
                ? { analysisMethodUsed: item?.[this.subtaskName].analysisMethodUsed }
                : null),
              ...(item?.[this.subtaskName]?.analysisMethodUsed && item?.[this.subtaskName]?.analysisMethods
                ? { analysisMethods: item?.[this.subtaskName].analysisMethods }
                : null),
            },
          }
        : item,
    );
  }

  private navigateNext(): void {
    this.router.navigate(
      [
        this.changing
          ? this.monitoringApproachType === 'CALCULATION_CO2'
            ? '../../'
            : '../'
          : '../analysis-method-used',
      ],
      { relativeTo: this.route },
    );
  }
}
