import { UntypedFormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { RequestTaskFileService } from '@shared/services/request-task-file-service/request-task-file.service';

import { GovukValidators } from 'govuk-components';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

export const measurementEmissionsFormProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore, ActivatedRoute, RequestTaskFileService],
  useFactory: (
    fb: UntypedFormBuilder,
    store: PermitApplicationStore<PermitApplicationState>,
    route: ActivatedRoute,
    requestTaskFileService: RequestTaskFileService,
  ) => {
    const index = Number(route.snapshot.paramMap.get('index'));
    const { taskKey } = route.snapshot.data;

    const state = store.getValue();
    const measuredEmissions =
      (state.permit.monitoringApproaches[taskKey] as MeasurementOfCO2MonitoringApproach)
        .emissionPointCategoryAppliedTiers?.[index]?.measuredEmissions ?? null;
    const justification = measuredEmissions?.noHighestRequiredTierJustification;

    return fb.group(
      {
        measurementDevicesOrMethods: [
          {
            value: measuredEmissions?.measurementDevicesOrMethods
              ? measuredEmissions?.measurementDevicesOrMethods.filter((item) =>
                  state.permit.measurementDevicesOrMethods.some((stateItem) => stateItem.id === item),
                )
              : null,
            disabled: !state.isEditable,
          },
          [GovukValidators.required('Select at least one measurement device')],
        ],
        samplingFrequency: [
          { value: measuredEmissions?.samplingFrequency ?? null, disabled: !state.isEditable },
          GovukValidators.required('Select a frequency'),
        ],
        otherSamplingFrequency: [
          {
            value: measuredEmissions?.samplingFrequency === 'OTHER' ? measuredEmissions?.otherSamplingFrequency : null,
            disabled: !state.isEditable,
          },
          [GovukValidators.required('Enter details'), GovukValidators.maxLength(50, 'Enter up to 50 characters')],
        ],
        tier: [
          { value: measuredEmissions?.tier ?? null, disabled: !state.isEditable },
          GovukValidators.required('Select a tier'),
        ],
        isHighestRequiredTier: [
          {
            value: measuredEmissions?.isHighestRequiredTier ?? null,
            disabled: !state.isEditable,
          },
          { validators: GovukValidators.required('Select yes or no') },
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
      },
      { updateOn: 'change' },
    );
  },
};
