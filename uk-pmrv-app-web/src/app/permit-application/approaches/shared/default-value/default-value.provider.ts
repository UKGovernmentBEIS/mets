import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { getMeasurementSubtaskData } from '@permit-application/approaches/measurement/category-tier/category-tier';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { GovukValidators } from 'govuk-components';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { getCalculationSubtaskData } from '../../calculation/category-tier/category-tier';

export const defaultValueProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore, ActivatedRoute],
  useFactory: (
    fb: UntypedFormBuilder,
    store: PermitApplicationStore<PermitApplicationState>,
    route: ActivatedRoute,
  ): UntypedFormGroup => {
    const index = Number(route.snapshot.paramMap.get('index'));
    const state = store.getValue();
    const disabled = !state.isEditable;
    const statusKey = route.snapshot.data.statusKey;

    const subtaskData =
      getCalculationSubtaskData(state, index, statusKey) ?? getMeasurementSubtaskData(state, index, statusKey);

    return fb.group(
      {
        defaultValueApplied: [
          { value: subtaskData?.defaultValueApplied ?? null, disabled },
          GovukValidators.required('Select yes or no'),
        ],
        type: [
          { value: subtaskData?.standardReferenceSource?.type ?? null, disabled },
          GovukValidators.required('Select an option'),
        ],
        otherTypeDetails: [
          { value: subtaskData?.standardReferenceSource?.otherTypeDetails ?? null, disabled },
          [GovukValidators.required('Enter a comment'), GovukValidators.maxLength(500, 'Enter up to 500 characters')],
        ],
        defaultValue: [
          { value: subtaskData?.standardReferenceSource?.defaultValue ?? null, disabled },
          [GovukValidators.maxLength(500, 'Enter up to 500 characters')],
        ],
      },
      { updateOn: 'change' },
    );
  },
};
