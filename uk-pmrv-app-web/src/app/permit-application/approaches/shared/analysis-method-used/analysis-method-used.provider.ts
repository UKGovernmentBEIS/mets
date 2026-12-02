import { FormArray, FormControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { getMeasurementSubtaskData } from '@permit-application/approaches/measurement/category-tier/category-tier';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { GovukValidators } from 'govuk-components';

import { CalculationAnalysisMethod } from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { getCalculationSubtaskData } from '../../calculation/category-tier/category-tier';

export const analysisMethodUsedProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore, ActivatedRoute],
  useFactory: (
    fb: UntypedFormBuilder,
    store: PermitApplicationStore<PermitApplicationState>,
    route: ActivatedRoute,
  ): UntypedFormGroup => {
    const index = Number(route.snapshot.paramMap.get('index'));
    const state = store.getValue();
    const statusKey = route.snapshot.data.statusKey;
    const disabled = !state.isEditable;

    const subtaskData =
      getCalculationSubtaskData(state, index, statusKey) ?? getMeasurementSubtaskData(state, index, statusKey);

    return fb.group(
      {
        analysisMethodUsed: [
          { value: subtaskData?.analysisMethodUsed ?? null, disabled },
          GovukValidators.required('Select yes or no'),
        ],
        analysisMethods: new FormArray([]),
      },
      { updateOn: 'change' },
    );
  },
};

export const createAnalysisMethodForm = (
  method = {} as CalculationAnalysisMethod,
  fileControl = new UntypedFormControl(),
) => {
  return new UntypedFormGroup({
    analysis: new FormControl(method?.analysis ?? null, {
      validators: [GovukValidators.required('Enter a method of analysis')],
    }),
    subParameter: new FormControl(method?.subParameter ?? null, {
      validators: [GovukValidators.maxLength(250, 'Enter up to 250 characters')],
    }),
    samplingFrequency: new FormControl(method?.samplingFrequency ?? null, {
      validators: [GovukValidators.required('Select a sampling frequency')],
    }),
    samplingFrequencyOtherDetails: new FormControl(method?.samplingFrequencyOtherDetails ?? null, {
      validators: [
        GovukValidators.required('Enter a short name'),
        GovukValidators.maxLength(500, 'Enter up to 500 characters'),
      ],
    }),
    frequencyMeetsMinRequirements: new FormControl(method?.frequencyMeetsMinRequirements ?? null, {
      validators: [GovukValidators.required('Select yes or no')],
    }),
    laboratoryName: new FormControl(method?.laboratoryName ?? null, {
      validators: [
        GovukValidators.required('Enter laboratory name'),
        GovukValidators.maxLength(250, 'Enter up to 250 characters'),
      ],
    }),
    laboratoryAccredited: new FormControl(method?.laboratoryAccredited ?? null, {
      validators: [GovukValidators.required('Select yes or no')],
    }),
    reducedSamplingFrequencyJustification: new FormControl(
      [
        method?.reducedSamplingFrequencyJustification?.isCostUnreasonable ? 'isCostUnreasonable' : null,
        method?.reducedSamplingFrequencyJustification?.isOneThirdRuleAndSampling ? 'isOneThirdRuleAndSampling' : null,
      ].filter(Boolean),
    ),
    files: fileControl,
  });
};
