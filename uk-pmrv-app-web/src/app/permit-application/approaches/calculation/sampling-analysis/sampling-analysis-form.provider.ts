import { InjectionToken } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { GovukValidators } from 'govuk-components';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { PermitProcedureFormComponent } from '../../../shared/procedure-form/procedure-form.component';

export const SAMPLING_ANALYSIS_FORM = new InjectionToken<UntypedFormGroup>('Sampling plan task form');

export const samplingAnalysisFormProvider = {
  provide: SAMPLING_ANALYSIS_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore],
  useFactory: (fb: UntypedFormBuilder, store: PermitApplicationStore<PermitApplicationState>) => {
    const state = store.getValue();
    const value = (state.permit.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      .samplingPlan;

    return fb.group({
      exist: [
        { value: value?.exist ?? null, disabled: !state.isEditable },
        { validators: GovukValidators.required('Select yes or no'), updateOn: 'change' },
      ],
      analysis: fb.group(PermitProcedureFormComponent.controlsFactory(value?.details?.analysis)),
    });
  },
};
