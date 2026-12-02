import {
  CalculationBiomassFraction,
  CalculationCarbonContent,
  CalculationConversionFactor,
  CalculationEmissionFactor,
  CalculationNetCalorificValue,
  CalculationOfCO2MonitoringApproach,
  CalculationOxidationFactor,
  CalculationSourceStreamCategoryAppliedTier,
} from 'pmrv-api';

import { StatusKey } from '../../../shared/types/permit-task.type';
import { PermitApplicationState } from '../../../store/permit-application.state';

export type CalculationCategoryAppliedTier = Omit<
  CalculationSourceStreamCategoryAppliedTier,
  'sourceStreamCategory' | 'activityData'
>;

export type CalculationTierCommon = CalculationEmissionFactor &
  CalculationOxidationFactor &
  CalculationCarbonContent &
  CalculationNetCalorificValue &
  CalculationConversionFactor &
  CalculationBiomassFraction;

export const calculationStatusKeyToSubtaskNameMapper: Partial<
  Record<StatusKey, keyof CalculationSourceStreamCategoryAppliedTier>
> = {
  CALCULATION_CO2_Calorific: 'netCalorificValue',
  CALCULATION_CO2_Emission_Factor: 'emissionFactor',
  CALCULATION_CO2_Oxidation_Factor: 'oxidationFactor',
  CALCULATION_CO2_Carbon_Content: 'carbonContent',
  CALCULATION_CO2_Conversion_Factor: 'conversionFactor',
  CALCULATION_CO2_Biomass_Fraction: 'biomassFraction',
};

export function getCalculationSubtaskData(state: PermitApplicationState, index: number, statusKey: StatusKey) {
  const sourceStreamCategory = (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
    ?.sourceStreamCategoryAppliedTiers?.[index] as CalculationCategoryAppliedTier;

  const subtask = calculationStatusKeyToSubtaskNameMapper[statusKey];
  return sourceStreamCategory?.[subtask];
}
