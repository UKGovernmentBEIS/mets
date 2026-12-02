import { UntypedFormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { RequestTaskFileService } from '@shared/services/request-task-file-service/request-task-file.service';

import { GovukValidators } from 'govuk-components';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../../shared/permit-task-form.token';

export const activityDataFormProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore, ActivatedRoute, RequestTaskFileService],
  useFactory: (
    fb: UntypedFormBuilder,
    store: PermitApplicationStore<PermitApplicationState>,
    route: ActivatedRoute,
    requestTaskFileService: RequestTaskFileService,
  ) => {
    const index = Number(route.snapshot.paramMap.get('index'));
    const state = store.getValue();

    const tiers = (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      .sourceStreamCategoryAppliedTiers;
    const activityData = tiers?.[index]?.activityData ?? null;
    const justification =
      (state.permit.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
        ?.sourceStreamCategoryAppliedTiers?.[index]?.activityData?.noHighestRequiredTierJustification ?? null;
    const disabled = !state.isEditable;

    return fb.group({
      measurementDevicesOrMethods: [
        {
          value: activityData?.measurementDevicesOrMethods
            ? activityData.measurementDevicesOrMethods.filter((device) =>
                store.permit.measurementDevicesOrMethods.some((stateDevice) => stateDevice.id === device),
              )
            : null,
          disabled,
        },
        GovukValidators.required('Select at least one measurement device'),
      ],
      uncertainty: [
        {
          value: activityData?.uncertainty,
          disabled,
        },
        GovukValidators.required('Select an overall metering uncertainty'),
      ],
      tier: [
        { value: activityData?.tier ?? null, disabled: !state.isEditable },
        { updateOn: 'change', validators: GovukValidators.required('Select a tier') },
      ],
      isHighestRequiredTier: [
        {
          value: activityData?.isHighestRequiredTier ?? null,
          disabled: disabled || activityData?.tier === 'TIER_4',
        },
        { updateOn: 'change', validators: GovukValidators.required('Select yes or no') },
      ],
      justification: [
        {
          value: [
            justification?.isCostUnreasonable ? 'isCostUnreasonable' : null,
            justification?.isTechnicallyInfeasible ? 'isTechnicallyInfeasible' : null,
          ].filter(Boolean),
          disabled: !state.isEditable,
        },
        GovukValidators.required('Select a justification'),
      ],
      technicalInfeasibilityExplanation: [
        {
          value: justification?.technicalInfeasibilityExplanation ?? null,
          disabled: !state.isEditable,
        },
        [
          GovukValidators.required(
            'Explain why it is not technically feasible to meet the highest tier, as set out in Article 17 of the Monitoring and Reporting Regulations (MRR)',
          ),
          GovukValidators.maxLength(10000, 'Enter up to 10000 characters'),
        ],
      ],
      files: requestTaskFileService.buildFormControl(
        store.getState().requestTaskId,
        justification?.files ?? [],
        store.getState().permitAttachments,
        store.getFileUploadSectionAttachmentActionContext(),
        false,
        !state.isEditable,
      ),
    });
  },
};
