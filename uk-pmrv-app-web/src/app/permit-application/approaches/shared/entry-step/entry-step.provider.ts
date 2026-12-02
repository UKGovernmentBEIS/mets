import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { getMeasurementSubtaskData } from '@permit-application/approaches/measurement/category-tier/category-tier';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { RequestTaskFileService } from '@shared/services/request-task-file-service/request-task-file.service';

import { GovukValidators } from 'govuk-components';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { getCalculationSubtaskData } from '../../calculation/category-tier/category-tier';

export const entryStepProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore, ActivatedRoute, RequestTaskFileService],
  useFactory: (
    fb: UntypedFormBuilder,
    store: PermitApplicationStore<PermitApplicationState>,
    route: ActivatedRoute,
    requestTaskFileService: RequestTaskFileService,
  ): UntypedFormGroup => {
    const index = Number(route.snapshot.paramMap.get('index'));
    const state = store.getValue();
    const disabled = !state.isEditable;
    const statusKey = route.snapshot.data.statusKey;
    const subtaskData =
      getCalculationSubtaskData(state, index, statusKey) ?? getMeasurementSubtaskData(state, index, statusKey);

    return fb.group(
      {
        exist: [
          { value: subtaskData?.exist ?? null, disabled },
          { validators: GovukValidators.required('Select yes or no') },
        ],
        tier: [{ value: subtaskData?.tier ?? null, disabled }, GovukValidators.required('Select a tier')],
        isHighestRequiredTier: [
          {
            value: subtaskData?.isHighestRequiredTier ?? null,
            disabled,
          },
          { validators: GovukValidators.required('Select yes or no') },
        ],
        justification: [
          {
            value: [
              subtaskData?.noHighestRequiredTierJustification?.isCostUnreasonable ? 'isCostUnreasonable' : null,
              subtaskData?.noHighestRequiredTierJustification?.isTechnicallyInfeasible
                ? 'isTechnicallyInfeasible'
                : null,
            ].filter(Boolean),
            disabled,
          },
          GovukValidators.required('Select a justification'),
        ],
        technicalInfeasibilityExplanation: [
          {
            value: subtaskData?.noHighestRequiredTierJustification?.technicalInfeasibilityExplanation ?? null,
            disabled,
          },
          [
            GovukValidators.required(
              'Explain why it is not technically feasible to meet the highest tier, as set out in Article 17 of the Monitoring and Reporting Regulations (MRR)',
            ),
            GovukValidators.maxLength(10000, 'Enter up to 10000 characters'),
          ],
        ],
        oneThirdRule: [
          { value: subtaskData?.oneThirdRule ?? null, disabled },
          GovukValidators.required('Select yes or no'),
        ],
        oneThirdRuleFiles: requestTaskFileService.buildFormControl(
          store.getState().requestTaskId,
          subtaskData?.oneThirdRuleFiles ?? [],
          store.getState().permitAttachments,
          store.getFileUploadSectionAttachmentActionContext(),
          false,
          disabled,
        ),
        files: requestTaskFileService.buildFormControl(
          store.getState().requestTaskId,
          subtaskData?.noHighestRequiredTierJustification?.files ?? [],
          store.getState().permitAttachments,
          store.getFileUploadSectionAttachmentActionContext(),
          false,
          disabled,
        ),
      },
      { updateOn: 'change' },
    );
  },
};
