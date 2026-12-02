import { UntypedFormBuilder } from '@angular/forms';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { GovukValidators } from 'govuk-components';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';

export const descriptionFormProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore],
  useFactory: (fb: UntypedFormBuilder, store: PermitApplicationStore<PermitApplicationState>) => {
    const state = store.getValue();

    return fb.group({
      approachDescription: [
        {
          value:
            (state.permit.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
              ?.approachDescription ?? null,
          disabled: !state.isEditable,
        },
        [
          GovukValidators.required('Enter the approach description used to determine measurement'),
          GovukValidators.maxLength(
            30000,
            'The approach description used to determine measurement should not be more than 30000 characters',
          ),
        ],
      ],
    });
  },
};
