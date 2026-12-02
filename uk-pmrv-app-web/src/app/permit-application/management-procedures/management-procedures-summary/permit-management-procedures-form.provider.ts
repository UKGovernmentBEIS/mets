import { UntypedFormBuilder, ValidatorFn } from '@angular/forms';

import { reviewGroupsTasks } from '@permit-application/review/utils/review.permit';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { StatusKey } from '@permit-application/shared/types/permit-task.type';
import { permitResolveSectionStatus } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { GovukValidators } from 'govuk-components';

export const managementProceduresFormProvider = {
  provide: PERMIT_TASK_FORM,
  deps: [UntypedFormBuilder, PermitApplicationStore],
  useFactory: (fb: UntypedFormBuilder, store: PermitApplicationStore<PermitApplicationState>) => {
    const reviewGroupTasks: string[] = reviewGroupsTasks.MANAGEMENT_PROCEDURES;
    const reviewGroupTasksStatuses: TaskItemStatus[] = [];

    reviewGroupTasks?.forEach((task) =>
      reviewGroupTasksStatuses.push(permitResolveSectionStatus(store.getState(), task as StatusKey)),
    );

    return fb.group(
      {},
      {
        validators: sectionCompleted(reviewGroupTasksStatuses),
        updateOn: 'change',
      },
    );
  },
};

function sectionCompleted(groupTaskStatuses: TaskItemStatus[]): ValidatorFn {
  return GovukValidators.builder('All sections must be completed', () => {
    return groupTaskStatuses.some((status) => status !== 'complete')
      ? { atLeastOne: 'All sections must be completed' }
      : null;
  });
}
