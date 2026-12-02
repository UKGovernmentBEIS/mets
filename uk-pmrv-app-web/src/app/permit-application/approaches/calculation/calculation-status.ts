import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { TaskItemStatus } from '../../../shared/task-list/task-list.interface';
import { StatusKey } from '../../shared/types/permit-task.type';
import { PermitApplicationState } from '../../store/permit-application.state';

/** Returns the status of the whole monitoring approach task */
export function CALCULATIONStatus(state: PermitApplicationState): TaskItemStatus {
  const tiers = (state.permit.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers;

  const tiersStatuses =
    tiers?.length > 0 ? tiers.map((_, index) => CALCULATIONCategoryTierStatus(state, index)) : ['not started'];

  const subtasksStatus =
    staticStatuses.every((status) => state.permitSectionsCompleted[status]?.[0]) &&
    tiersStatuses.every((status) => status === 'complete')
      ? 'complete'
      : tiersStatuses.some((status) => status === 'needs review')
        ? 'needs review'
        : staticStatuses.some((status) => state.permitSectionsCompleted[status]?.[0]) ||
            tiersStatuses.some((status) => status === 'in progress' || status === 'complete')
          ? 'in progress'
          : 'not started';

  return subtasksStatus;
}

/** Returns the status of source stream category applier tier with given index */
export function CALCULATIONCategoryTierStatus(state: PermitApplicationState, index: number): TaskItemStatus {
  const newCategoryTierStatuses = [...categoryTierStatuses, 'CALCULATION_CO2_Category_Tier'];
  const calculationTierStatuses = newCategoryTierStatuses.map(
    (section) => state.permitSectionsCompleted[section]?.[index],
  );
  const completedStatuses = calculationTierStatuses.filter((status) => !!status);
  const indexOfUndefinedStatus = calculationTierStatuses.findIndex((status) => status === undefined);

  if (
    indexOfUndefinedStatus === calculationTierStatuses.length - 1 &&
    completedStatuses.length === newCategoryTierStatuses.length - 1
  ) {
    calculationTierStatuses[calculationTierStatuses.length - 1] = true;
  }

  return isCategoryValid(state, index) && areActivityDataValid(state, index)
    ? calculationTierStatuses.every((status) => !!status)
      ? 'complete'
      : calculationTierStatuses.some((status) => !!status)
        ? 'in progress'
        : 'not started'
    : 'needs review';
}

/** Returns the status of the given source stream category applied tier subtask */
export function CALCULATIONCategoryTierSubtaskStatus(
  state: PermitApplicationState,
  key: StatusKey,
  index: number,
): TaskItemStatus {
  switch (key) {
    case 'CALCULATION_CO2_Category':
      return isSourceStreamCategoryExist(state, index)
        ? state.permitSectionsCompleted[key]?.[index]
          ? isCategoryValid(state, index)
            ? 'complete'
            : 'needs review'
          : 'in progress'
        : 'not started';
    case 'CALCULATION_CO2_Emission_Factor':
      return CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'not started'
        ? 'cannot start yet'
        : isCategoryTierEmissionFactorExist(state, index)
          ? state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress'
          : 'not started';
    case 'CALCULATION_CO2_Calorific':
      return CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'not started'
        ? 'cannot start yet'
        : isCategoryTierCalorificValueExist(state, index)
          ? state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress'
          : 'not started';
    case 'CALCULATION_CO2_Oxidation_Factor':
      return CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'not started'
        ? 'cannot start yet'
        : isCategoryTierOxidationFactorExist(state, index)
          ? state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress'
          : 'not started';
    case 'CALCULATION_CO2_Biomass_Fraction':
      return CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'not started'
        ? 'cannot start yet'
        : isCategoryTierBiomassFractionExist(state, index)
          ? state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress'
          : 'not started';
    case 'CALCULATION_CO2_Carbon_Content':
      return CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'not started'
        ? 'cannot start yet'
        : isCategoryTierCarbonContentExist(state, index)
          ? state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress'
          : 'not started';
    case 'CALCULATION_CO2_Conversion_Factor':
      return CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'not started'
        ? 'cannot start yet'
        : isCategoryTierConversionFactorExist(state, index)
          ? state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress'
          : 'not started';
    case 'CALCULATION_CO2_Activity_Data':
      return !doActivityDataExist(state, index)
        ? !areActivityDataPrerequisitesMet(state, index)
          ? 'cannot start yet'
          : 'not started'
        : !areActivityDataValid(state, index)
          ? 'needs review'
          : state.permitSectionsCompleted[key]?.[index]
            ? 'complete'
            : 'in progress';
    default:
      return state.permitSectionsCompleted[key]?.[index] ? 'complete' : 'not started';
  }
}

function isSourceStreamCategoryExist(state: PermitApplicationState, index: number): boolean {
  return !!(
    (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      ?.sourceStreamCategoryAppliedTiers?.[index] as any
  )?.sourceStreamCategory;
}

function isCategoryTierEmissionFactorExist(state: PermitApplicationState, index: number): boolean {
  return !!(
    (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      ?.sourceStreamCategoryAppliedTiers?.[index] as any
  )?.emissionFactor;
}

function isCategoryTierCalorificValueExist(state: PermitApplicationState, index: number): boolean {
  return !!(
    (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      ?.sourceStreamCategoryAppliedTiers?.[index] as any
  )?.netCalorificValue;
}

function isCategoryTierOxidationFactorExist(state: PermitApplicationState, index: number): boolean {
  return !!(state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers?.[index]?.oxidationFactor;
}

function isCategoryTierBiomassFractionExist(state: PermitApplicationState, index: number): boolean {
  return !!(state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers?.[index]?.biomassFraction;
}
function isCategoryTierCarbonContentExist(state: PermitApplicationState, index: number): boolean {
  return !!(state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers?.[index]?.carbonContent;
}

function isCategoryTierConversionFactorExist(state: PermitApplicationState, index: number): boolean {
  return !!(state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers?.[index]?.conversionFactor;
}

export function areCategoryTierPrerequisitesMet(state: PermitApplicationState): boolean {
  return state.permitSectionsCompleted.sourceStreams?.[0] && state.permitSectionsCompleted.emissionSources?.[0];
}

/** Returns true if reference state is valid and all ids used in stream category exist */
function isCategoryValid(state: PermitApplicationState, index: number): boolean {
  return (
    !!state.permit.sourceStreams?.find(
      (stream) =>
        stream.id ===
        (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
          .sourceStreamCategoryAppliedTiers?.[index]?.sourceStreamCategory?.sourceStream,
    ) &&
    (
      state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
    ).sourceStreamCategoryAppliedTiers[index]?.sourceStreamCategory?.emissionSources?.every((id) =>
      state.permit.emissionSources?.map((source) => source.id).includes(id),
    )
  );
}

function areActivityDataPrerequisitesMet(state: PermitApplicationState, index: number): boolean {
  return (
    state.permitSectionsCompleted.measurementDevicesOrMethods?.[0] &&
    CALCULATIONCategoryTierSubtaskStatus(state, 'CALCULATION_CO2_Category', index) === 'complete'
  );
}

function doActivityDataExist(state: PermitApplicationState, index: number): boolean {
  return !!(state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers?.[index]?.activityData;
}

export function areActivityDataValid(state: PermitApplicationState, index: number): boolean {
  return (
    !doActivityDataExist(state, index) ||
    (
      state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
    ).sourceStreamCategoryAppliedTiers[index]?.activityData?.measurementDevicesOrMethods.every((id) =>
      state.permit.measurementDevicesOrMethods.map((source) => source.id).includes(id),
    )
  );
}

export function CALCULATIONPlanStatus(state: PermitApplicationState): TaskItemStatus {
  const plan = (state.permit.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)?.samplingPlan;
  return state.permitSectionsCompleted.CALCULATION_CO2_Plan?.[0]
    ? 'complete'
    : plan?.exist !== undefined
      ? 'in progress'
      : 'not started';
}

export const categoryTierStatuses = [
  'CALCULATION_CO2_Category',
  'CALCULATION_CO2_Activity_Data',
  'CALCULATION_CO2_Calorific',
  'CALCULATION_CO2_Emission_Factor',
  'CALCULATION_CO2_Oxidation_Factor',
  'CALCULATION_CO2_Carbon_Content',
  'CALCULATION_CO2_Conversion_Factor',
  'CALCULATION_CO2_Biomass_Fraction',
] as const;

export const staticStatuses = ['CALCULATION_CO2_Description', 'CALCULATION_CO2_Plan'] as const;
export type statuses =
  | (typeof staticStatuses)[number]
  | (typeof categoryTierStatuses)[number]
  | 'CALCULATION_CO2_Category_Tier';
