import { FallbackMonitoringApproach } from 'pmrv-api';

import { TaskItemStatus } from '../../../shared/task-list/task-list.interface';
import { PermitApplicationState } from '../../store/permit-application.state';

export function FALLBACKStatus(state: PermitApplicationState): TaskItemStatus {
  const tiers = (state.permit.monitoringApproaches?.FALLBACK as FallbackMonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers;

  const tiersStatuses =
    tiers?.length > 0 ? tiers.map((_, index) => FALLBACKCategoryTierStatus(state, index)) : ['not started'];

  const subtasksStatus =
    fallbackStaticStatuses.every((status) => state.permitSectionsCompleted[status]?.[0]) &&
    tiersStatuses.every((status) => status === 'complete')
      ? 'complete'
      : tiersStatuses.some((status) => status === 'needs review')
        ? 'needs review'
        : fallbackStaticStatuses.some((status) => state.permitSectionsCompleted[status]?.[0]) ||
            tiersStatuses.some((status) => status === 'in progress' || status === 'complete')
          ? 'in progress'
          : 'not started';

  return subtasksStatus;
}

/** Returns the status of source stream category applier tier */
export function FALLBACKCategoryTierStatus(state: PermitApplicationState, index: number): TaskItemStatus {
  return FALLBACKCategoryTierSubtaskStatus(state, index);
}

/** Returns the status of source stream category applied tier subtask */
export function FALLBACKCategoryTierSubtaskStatus(state: PermitApplicationState, index: number): TaskItemStatus {
  return state.permitSectionsCompleted?.FALLBACK_Category?.[index]
    ? isFallbackCategoryValid(state, index)
      ? 'complete'
      : 'needs review'
    : state.permitSectionsCompleted?.FALLBACK_Category?.[index] === false
      ? isFallbackCategoryValid(state, index)
        ? 'in progress'
        : 'needs review'
      : 'not started';
}

export function areCategoryTierPrerequisitesMet(state: PermitApplicationState): boolean {
  return (
    state.permitSectionsCompleted.sourceStreams?.[0] &&
    state.permitSectionsCompleted.measurementDevicesOrMethods?.[0] &&
    state.permitSectionsCompleted.emissionSources?.[0]
  );
}

export const fallbackStaticStatuses = ['FALLBACK_Description', 'FALLBACK_Uncertainty'] as const;
export type FallbackStatuses = 'FALLBACK_Category_Tier' | (typeof fallbackStaticStatuses)[number] | 'FALLBACK_Category';

/** Returns true if reference state is valid and all ids used in stream category exist */
function isFallbackCategoryValid(state: PermitApplicationState, index: number): boolean {
  return (
    !!state.permit.sourceStreams?.find(
      (stream) =>
        stream.id ===
        (state.permit.monitoringApproaches.FALLBACK as FallbackMonitoringApproach).sourceStreamCategoryAppliedTiers[
          index
        ]?.sourceStreamCategory?.sourceStream,
    ) &&
    (state.permit.monitoringApproaches.FALLBACK as FallbackMonitoringApproach).sourceStreamCategoryAppliedTiers[
      index
    ]?.sourceStreamCategory?.emissionSources?.every((id) =>
      state.permit.emissionSources?.map((source) => source.id).includes(id),
    ) &&
    (state.permit.monitoringApproaches.FALLBACK as FallbackMonitoringApproach).sourceStreamCategoryAppliedTiers[
      index
    ]?.sourceStreamCategory?.measurementDevicesOrMethods.every((id) =>
      state.permit.measurementDevicesOrMethods.map((device) => device.id).includes(id),
    )
  );
}
