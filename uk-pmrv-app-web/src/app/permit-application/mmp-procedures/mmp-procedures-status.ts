import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

export function mmpProceduresStatus(state: PermitApplicationState): TaskItemStatus {
  const mmpProcedures = state.permit?.monitoringMethodologyPlans?.digitizedPlan?.procedures;
  return state.permitSectionsCompleted?.MMP_PROCEDURES?.[0] ||
    (state.permitSectionsCompleted?.MMP_PROCEDURES === undefined && mmpProcedures !== undefined)
    ? 'complete'
    : mmpProcedures !== undefined
      ? 'in progress'
      : 'not started';
}

export const procedureTypes = [
  'ASSIGNMENT_OF_RESPONSIBILITIES',
  'MONITORING_PLAN_APPROPRIATENESS',
  'DATA_FLOW_ACTIVITIES',
  'CONTROL_ACTIVITIES',
];
