import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

export function mmpInstallationDescriptionStatus(state: PermitApplicationState): TaskItemStatus {
  const mmpInstallationDescription = state.permit?.monitoringMethodologyPlans?.digitizedPlan?.installationDescription;
  return state.permitSectionsCompleted?.MMP_INSTALLATION_DESCRIPTION?.[0] ||
    (state.permitSectionsCompleted?.MMP_INSTALLATION_DESCRIPTION === undefined &&
      mmpInstallationDescription !== undefined)
    ? 'complete'
    : mmpInstallationDescription !== undefined
      ? 'in progress'
      : 'not started';
}
