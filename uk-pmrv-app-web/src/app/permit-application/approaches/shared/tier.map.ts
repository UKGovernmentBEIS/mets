import { CALCULATIONCategoryTierStatus } from '../calculation/calculation-status';
import { MEASUREMENTCategoryTierStatus } from '../measurement/measurement-status';

const nextStepWithTrueConditionalContent = {
  hasConditionalContent: true,
  nextStep: {
    isHighestRequiredTier: 'default-value',
    isNotHighestRequiredTier: 'tier-justification',
  },
};

const commonApproachTierOption = {
  options: [
    {
      label: 'Tier 3',
      value: 'TIER_3',
      hasConditionalContent: false,
      nextStep: 'default-value',
    },
    {
      label: 'Tier 2',
      value: 'TIER_2',
      ...nextStepWithTrueConditionalContent,
    },
    {
      label: 'Tier 1',
      value: 'TIER_1',
      ...nextStepWithTrueConditionalContent,
    },
    {
      label: 'No tier',
      value: 'NO_TIER',
      ...nextStepWithTrueConditionalContent,
    },
  ],
};

export const formTierOptionsMap: Record<
  string,
  {
    options: Array<{
      label: string;
      value: string;
      hasConditionalContent: boolean;
      nextStep: string | { isHighestRequiredTier: string; isNotHighestRequiredTier: string };
    }>;
  }
> = {
  CALCULATION_CO2_Calorific: {
    options: [
      {
        label: 'Tier 3',
        value: 'TIER_3',
        hasConditionalContent: false,
        nextStep: 'default-value',
      },
      {
        label: 'Tier 2b',
        value: 'TIER_2B',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 2a',
        value: 'TIER_2A',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 1',
        value: 'TIER_1',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'No tier',
        value: 'NO_TIER',
        ...nextStepWithTrueConditionalContent,
      },
    ],
  },
  CALCULATION_CO2_Emission_Factor: {
    options: [
      {
        label: 'Tier 3',
        value: 'TIER_3',
        hasConditionalContent: false,
        nextStep: 'one-third',
      },
      {
        label: 'Tier 2b',
        value: 'TIER_2B',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 2a',
        value: 'TIER_2A',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 2',
        value: 'TIER_2',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 1',
        value: 'TIER_1',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'No tier',
        value: 'NO_TIER',
        ...nextStepWithTrueConditionalContent,
      },
    ],
  },
  CALCULATION_CO2_Oxidation_Factor: {
    options: [
      {
        label: 'Tier 3',
        value: 'TIER_3',
        hasConditionalContent: false,
        nextStep: 'default-value',
      },
      {
        label: 'Tier 2',
        value: 'TIER_2',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 1',
        value: 'TIER_1',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'No tier',
        value: 'NO_TIER',
        ...nextStepWithTrueConditionalContent,
      },
    ],
  },
  CALCULATION_CO2_Carbon_Content: {
    options: [
      {
        label: 'Tier 3',
        value: 'TIER_3',
        hasConditionalContent: false,
        nextStep: 'one-third',
      },
      {
        label: 'Tier 2b',
        value: 'TIER_2B',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 2a',
        value: 'TIER_2A',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'Tier 1',
        value: 'TIER_1',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'No tier',
        value: 'NO_TIER',
        ...nextStepWithTrueConditionalContent,
      },
    ],
  },
  CALCULATION_CO2_Conversion_Factor: {
    options: [
      {
        label: 'Tier 2',
        value: 'TIER_2',
        hasConditionalContent: false,
        nextStep: 'default-value',
      },
      {
        label: 'Tier 1',
        value: 'TIER_1',
        ...nextStepWithTrueConditionalContent,
      },
      {
        label: 'No tier',
        value: 'NO_TIER',
        ...nextStepWithTrueConditionalContent,
      },
    ],
  },
  CALCULATION_CO2_Biomass_Fraction: commonApproachTierOption,
  MEASUREMENT_CO2_Biomass_Fraction: commonApproachTierOption,
};

export function getMaxTier(statusKey: string) {
  return formTierOptionsMap[statusKey].options.find((option) => option.hasConditionalContent === false);
}

export const getCategoryTierStatusFn = (categoryTierStatusKey: string) => {
  switch (categoryTierStatusKey) {
    case 'CALCULATION_CO2_Category_Tier':
      return CALCULATIONCategoryTierStatus;
    case 'MEASUREMENT_CO2_Category_Tier':
      return MEASUREMENTCategoryTierStatus;
  }
};

export const getApproachTaskStatusKey = (categoryTierStatusKey: string) => {
  if (categoryTierStatusKey.includes('CALCULATION_CO2')) {
    return 'CALCULATION_CO2';
  } else if (categoryTierStatusKey.includes('MEASUREMENT_CO2')) {
    return 'MEASUREMENT_CO2';
  } else {
    return null;
  }
};
