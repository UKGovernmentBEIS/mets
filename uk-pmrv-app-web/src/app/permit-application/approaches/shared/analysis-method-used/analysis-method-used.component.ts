import { AsyncPipe, CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  Injector,
  OnInit,
  runInInjectionContext,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormArray, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, startWith, switchMap, takeUntil, tap } from 'rxjs';

import { DestroySubject } from '@core/services/destroy-subject.service';
import {
  getMeasurementSubtaskData,
  measurementStatusKeyToSubtaskNameMapper,
} from '@permit-application/approaches/measurement/category-tier/category-tier';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { EmissionPointCategoryNamePipe } from '@permit-application/shared/pipes/emission-point-category-name.pipe';
import { SamplingFrequencyPipe } from '@permit-application/shared/pipes/sampling-frequency.pipe';
import { SourceStreamCategoryNamePipe } from '@permit-application/shared/pipes/source-stream-category-name.pipe';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { UuidFilePair } from '@shared/file-input/file-upload-event';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { RequestTaskFileService } from '@shared/services/request-task-file-service/request-task-file.service';
import { SharedModule } from '@shared/shared.module';

import {
  ButtonDirective,
  CheckboxComponent,
  CheckboxesComponent,
  GovukValidators,
  LinkDirective,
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
  CalculationTierCommon,
  getCalculationSubtaskData,
} from '../../calculation/category-tier/category-tier';
import { PermitApproachCategoryTierSubtaskNamePipe } from '../pipes/subtask-name.pipe';
import { getApproachTaskStatusKey, getCategoryTierStatusFn } from '../tier.map';
import { analysisMethodUsedProvider, createAnalysisMethodForm } from './analysis-method-used.provider';

@Component({
  selector: 'app-permit-approach-category-tier-analysis-method-used',
  imports: [
    AsyncPipe,
    ButtonDirective,
    CheckboxComponent,
    CheckboxesComponent,
    CommonModule,
    EmissionPointCategoryNamePipe,
    MonitoringApproachDescriptionPipe,
    LinkDirective,
    PermitApproachCategoryTierSubtaskNamePipe,
    PermitTaskComponent,
    RadioOptionComponent,
    RadioComponent,
    SamplingFrequencyPipe,
    SharedModule,
    SourceStreamCategoryNamePipe,
    TextInputComponent,
  ],
  templateUrl: './analysis-method-used.component.html',
  styles: `
    a {
      color: var(--govuk-link-colour, #1a65a6);
      cursor: pointer;
    }
    .govuk-grid-column-one-quarter:has(a) {
      text-align: right !important;
    }
  `,
  providers: [analysisMethodUsedProvider, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApproachCategoryTierAnalysisMethodUsedComponent implements OnInit, PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  private readonly injector: Injector = inject(Injector);
  private readonly destroy$ = inject(DestroySubject);
  private readonly requestTaskFileService = inject(RequestTaskFileService);

  private readonly taskKey = this.route.snapshot.data.taskKey;
  private readonly categoryAppliedTiers$ = this.store.findTask<CalculationCategoryAppliedTier[]>(this.taskKey);
  readonly state = toSignal(this.store.pipe(first()));
  readonly statusKey = this.route.snapshot.data.statusKey;
  readonly categoryTierStatusKey: string = this.route.snapshot.data.categoryTierStatusKey;
  private readonly subtaskName =
    calculationStatusKeyToSubtaskNameMapper[this.statusKey] ?? measurementStatusKeyToSubtaskNameMapper[this.statusKey];
  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  private readonly index = toSignal(this.index$);
  readonly formValues = toSignal(this.form.valueChanges.pipe(takeUntil(this.destroy$)));
  private readonly formValueAnalysisMethodUsed = toSignal(
    this.form.get('analysisMethodUsed').valueChanges.pipe(takeUntil(this.destroy$)),
  );
  readonly monitoringApproachType = this.statusKey.includes('MEASUREMENT_CO2') ? 'MEASUREMENT_CO2' : 'CALCULATION_CO2';
  readonly categoryAppliedTier = toSignal(this.categoryAppliedTiers$);

  readonly samplingFrequencyMap = [
    'CONTINUOUS',
    'DAILY',
    'WEEKLY',
    'MONTHLY',
    'QUARTERLY',
    'BI_ANNUALLY',
    'ANNUALLY',
    'OTHER',
  ];

  get analysisMethods(): UntypedFormArray {
    return this.form.get('analysisMethods') as UntypedFormArray;
  }

  ngOnInit(): void {
    const state = this.store.getState();

    this.initiateAnalysisMethods(state);
    this.manipulateGuardQuestionValidity();
  }

  initiateAnalysisMethods(state: PermitApplicationState) {
    const subtaskData =
      getCalculationSubtaskData(state, this.index(), this.statusKey) ??
      getMeasurementSubtaskData(state, this.index(), this.statusKey);

    (subtaskData.analysisMethodUsed ? subtaskData.analysisMethods : [])?.forEach((method, index) => {
      const fileControl = this.requestTaskFileService.buildFormControl(
        state.requestTaskId,
        (method?.files ?? []).concat(method?.reducedSamplingFrequencyJustification?.files ?? []),
        state.permitAttachments,
        this.store.getFileUploadSectionAttachmentActionContext(),
        false,
        !state.isEditable,
      );

      this.analysisMethods.push(createAnalysisMethodForm(method, fileControl));
      this.manipulateFrequencyMeetsMinRequirementsValidity(index);
    });
  }

  manipulateGuardQuestionValidity() {
    runInInjectionContext(this.injector, (): void => {
      effect((): void => {
        const value = this.formValueAnalysisMethodUsed() as CalculationTierCommon['analysisMethodUsed'];

        if (value) {
          if (this.analysisMethods.controls?.length === 0) {
            this.onAddMethod();
          }

          this.analysisMethods.controls.forEach((group) => {
            group.get('analysis').enable();
            group.get('subParameter').enable();
            group.get('samplingFrequency').enable();
            group.get('samplingFrequencyOtherDetails').enable();
            group.get('frequencyMeetsMinRequirements').enable();
            group.get('laboratoryName').enable();
            group.get('laboratoryAccredited').enable();
            group.get('files').enable();
          });
        } else {
          this.analysisMethods.controls.forEach((group) => {
            group.get('analysis').disable();
            group.get('subParameter').disable();
            group.get('samplingFrequency').disable();
            group.get('samplingFrequencyOtherDetails').disable();
            group.get('frequencyMeetsMinRequirements').disable();
            group.get('laboratoryName').disable();
            group.get('laboratoryAccredited').disable();
            group.get('files').disable();
          });
        }
      });

      this.form.get('analysisMethodUsed').updateValueAndValidity();
    });
  }

  manipulateFrequencyMeetsMinRequirementsValidity(methodIndex: number) {
    const formGroup = this.analysisMethods.at(methodIndex);
    const frequencyControl = formGroup?.get('frequencyMeetsMinRequirements');
    const justificationControl = formGroup?.get('reducedSamplingFrequencyJustification');

    frequencyControl?.valueChanges
      .pipe(startWith(frequencyControl.value), takeUntil(this.destroy$))
      .subscribe((value) => {
        if (value === false) {
          justificationControl.enable({ emitEvent: false });
          justificationControl.setValidators([GovukValidators.required('Select a reason')]);
        } else {
          justificationControl.clearValidators();
          justificationControl.disable({ emitEvent: false });

          if (value === true) {
            justificationControl.setValue([], { emitEvent: false });
          }
        }

        justificationControl.updateValueAndValidity({ emitEvent: false });
      });
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }

  onAddMethod() {
    const state = this.state();

    const fileControl = this.requestTaskFileService.buildFormControl(
      state.requestTaskId,
      [],
      state.permitAttachments,
      this.store.getFileUploadSectionAttachmentActionContext(),
      false,
      !state.isEditable,
    );

    this.analysisMethods.push(createAnalysisMethodForm(null, fileControl));

    const index = this.analysisMethods.length - 1;
    this.manipulateFrequencyMeetsMinRequirementsValidity(index);
  }

  onContinue(): void {
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    combineLatest([this.index$, this.categoryAppliedTiers$, this.store])
      .pipe(
        first(),
        switchMap(([index, categoryAppliedTiers, state]) =>
          this.store.postTask(
            this.taskKey,
            this.buildData(categoryAppliedTiers, index),
            state.permitSectionsCompleted[this.statusKey].map((item, idx) => (index === idx ? true : item)),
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
          const files: Array<UuidFilePair> = [];

          this.form.value?.analysisMethods?.forEach((method: any) => {
            method?.files?.forEach((file: UuidFilePair) => files.push(file));
          });

          return this.store.setState({
            ...state,
            permitAttachments: {
              ...state.permitAttachments,
              ...files?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
            },
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() =>
        this.router.navigate([this.statusKey === 'MEASUREMENT_CO2_Biomass_Fraction' ? '../' : '../../'], {
          relativeTo: this.route,
        }),
      );
  }

  private buildData(
    categoryAppliedTiers: CalculationCategoryAppliedTier[],
    index: number,
  ): CalculationCategoryAppliedTier[] {
    const { analysisMethodUsed, analysisMethods = [] } = this.form.value as CalculationTierCommon;

    const analysisMethodsPayload = analysisMethods?.map((method) => ({
      ...method,
      ...(method?.frequencyMeetsMinRequirements
        ? null
        : {
            reducedSamplingFrequencyJustification: {
              isCostUnreasonable: (method?.reducedSamplingFrequencyJustification as Array<string>)?.includes(
                'isCostUnreasonable',
              ),
              isOneThirdRuleAndSampling: (method?.reducedSamplingFrequencyJustification as Array<string>)?.includes(
                'isOneThirdRuleAndSampling',
              ),
            },
          }),
      files: method?.files?.map((file: any) => file.uuid),
    }));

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
              defaultValueApplied: item?.[this.subtaskName]?.defaultValueApplied,
              ...(item?.[this.subtaskName]?.defaultValueApplied && item?.[this.subtaskName]?.standardReferenceSource
                ? { standardReferenceSource: item?.[this.subtaskName].standardReferenceSource }
                : null),
              analysisMethodUsed,
              analysisMethods: analysisMethodUsed ? analysisMethodsPayload : undefined,
            },
          }
        : item,
    );
  }
}
