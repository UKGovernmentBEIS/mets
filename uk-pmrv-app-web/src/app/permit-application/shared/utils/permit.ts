import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { AboutVariationGroupKey } from '@permit-variation/variation-types';

import {
  CalculationOfCO2MonitoringApproach,
  MeasurementOfCO2MonitoringApproach,
  PermitContainer,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  RequestActionDTO,
  RequestTaskActionProcessDTO,
  RequestTaskDTO,
} from 'pmrv-api';

import { resolvePermitSectionStatus } from './permit-section-status-resolver';

export const permitTypeMap: Record<PermitContainer['permitType'], string> = {
  GHGE: 'GHGE',
  HSE: 'HSE',
  WASTE: 'Waste voluntary',
};

export const permitTypeMapLowercase: Record<PermitContainer['permitType'], string> = {
  GHGE: 'GHGE',
  HSE: 'HSE',
  WASTE: 'waste voluntary',
};

export const notifyOperatorRequestTaskActionTypes: Array<RequestTaskActionProcessDTO['requestTaskActionType']> = [
  'PERMIT_ISSUANCE_NOTIFY_OPERATOR_FOR_DECISION',
  'PERMIT_VARIATION_NOTIFY_OPERATOR_FOR_DECISION',
  'PERMIT_VARIATION_NOTIFY_OPERATOR_FOR_DECISION_REGULATOR_LED',
  'PERMIT_TRANSFER_B_NOTIFY_OPERATOR_FOR_DECISION',
];

export const peerReviewRequestTaskActionTypes: Array<RequestTaskActionProcessDTO['requestTaskActionType']> = [
  'PERMIT_ISSUANCE_REQUEST_PEER_REVIEW',
  'PERMIT_VARIATION_REQUEST_PEER_REVIEW',
  'PERMIT_VARIATION_REQUEST_PEER_REVIEW_REGULATOR_LED',
  'PERMIT_TRANSFER_B_REQUEST_PEER_REVIEW',
];

export const peerReviewSubmitRequestTaskActionTypes: Array<RequestTaskActionProcessDTO['requestTaskActionType']> = [
  'PERMIT_ISSUANCE_REVIEW_SUBMIT_PEER_REVIEW_DECISION',
  'PERMIT_VARIATION_REVIEW_SUBMIT_PEER_REVIEW_DECISION',
  'PERMIT_VARIATION_REVIEW_SUBMIT_PEER_REVIEW_DECISION_REGULATOR_LED',
  'PERMIT_TRANSFER_B_REVIEW_SUBMIT_PEER_REVIEW_DECISION',
];

export const returnForAmendRequestTaskActionTypes: Array<RequestTaskActionProcessDTO['requestTaskActionType']> = [
  'PERMIT_ISSUANCE_REVIEW_RETURN_FOR_AMENDS',
  'PERMIT_VARIATION_REVIEW_RETURN_FOR_AMENDS',
  'PERMIT_TRANSFER_B_REVIEW_RETURN_FOR_AMENDS',
];

export const reviewRequestTaskTypes: Array<RequestTaskDTO['type']> = [
  'PERMIT_ISSUANCE_APPLICATION_REVIEW',
  'PERMIT_ISSUANCE_WAIT_FOR_AMENDS',
  'PERMIT_ISSUANCE_WAIT_FOR_PEER_REVIEW',
  'PERMIT_ISSUANCE_APPLICATION_PEER_REVIEW',
  'PERMIT_VARIATION_APPLICATION_REVIEW',
  'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_SUBMIT', //special case. it is considered as review task (uses review related pages)
  'PERMIT_VARIATION_APPLICATION_PEER_REVIEW',
  'PERMIT_VARIATION_WAIT_FOR_PEER_REVIEW',
  'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_PEER_REVIEW',
  'PERMIT_VARIATION_REGULATOR_LED_WAIT_FOR_PEER_REVIEW',
  'PERMIT_TRANSFER_B_APPLICATION_REVIEW',
  'PERMIT_TRANSFER_B_APPLICATION_PEER_REVIEW',
];

export const reviewRequestActionTypes: Array<RequestActionDTO['type']> = [
  'PERMIT_ISSUANCE_APPLICATION_GRANTED',
  'PERMIT_VARIATION_APPLICATION_GRANTED',
  'PERMIT_TRANSFER_B_APPLICATION_GRANTED',
  'PERMIT_VARIATION_APPLICATION_REGULATOR_LED_APPROVED',
];

export const amendRequestTaskTypes: Array<RequestTaskDTO['type']> = [
  'PERMIT_ISSUANCE_APPLICATION_AMENDS_SUBMIT',
  'PERMIT_VARIATION_APPLICATION_AMENDS_SUBMIT',
  'PERMIT_TRANSFER_B_APPLICATION_AMENDS_SUBMIT',
];

export const recallRequestTaskActionTypes: Array<RequestTaskActionProcessDTO['requestTaskActionType']> = [
  'PERMIT_ISSUANCE_RECALL_FROM_AMENDS',
  'PERMIT_VARIATION_RECALL_FROM_AMENDS',
  'PERMIT_TRANSFER_B_RECALL_FROM_AMENDS',
];

export const isVariationRegulatorLedRequestTask = (requestTaskType: RequestTaskDTO['type']) => {
  return [
    'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_SUBMIT',
    'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_PEER_REVIEW',
    'PERMIT_VARIATION_REGULATOR_LED_WAIT_FOR_PEER_REVIEW',
  ].includes(requestTaskType);
};

export const isVariationRegulatorLedRequest = (state: PermitApplicationState): boolean => {
  return state.isRequestTask
    ? isVariationRegulatorLedRequestTask(state.requestTaskType)
    : state.requestActionType === 'PERMIT_VARIATION_APPLICATION_REGULATOR_LED_APPROVED';
};

export const getPermitWizardStep = (
  subtask: string,
  currentStep: string = null,
  changing: boolean = false,
  hasChangePathFactor = false,
): {
  next: string;
  previous: string;
} => {
  switch (subtask) {
    case 'about-variation':
      switch (currentStep) {
        case 'changes':
          return { next: '../summary', previous: '../' };
        case 'summary':
          return { next: '../../', previous: '../../' };

        // first step paths
        default:
          return { next: changing ? './summary' : './changes', previous: '../' };
      }
    case 'installation-details':
      // first path is not editable
      switch (currentStep) {
        case 'other-permits':
          return { next: changing ? '../summary' : '../description', previous: '../' };
        case 'description':
          return { next: changing ? '../summary' : '../regulated-activities', previous: '../other-permits' };
        case 'regulated-activities':
          return { next: changing ? '../summary' : '../category', previous: '../description' };
        case 'category':
          return { next: '../summary', previous: '../regulated-activities' };
        case 'summary':
          return { next: '../../', previous: '../../' };

        default:
          return { next: changing ? '../summary' : './other-permits', previous: '../' };
      }
    case 'monitoring-methodology-plan':
      switch (currentStep) {
        case 'upload-file':
          return { next: '../summary', previous: '../' };
        case 'summary':
          return { next: '../../', previous: '../../' };

        // first step paths
        default:
          return { next: changing ? './summary' : './upload-file', previous: '../' };
      }
    case 'mmp-installation-description':
      switch (currentStep) {
        case 'upload-file':
          return { next: changing ? '../summary' : '../connections', previous: '../' };
        case 'connections':
          return { next: '../summary', previous: '../upload-file' };
        case 'summary':
          return { next: '../../', previous: '../../' };

        // first step paths
        default:
          return { next: changing ? './summary' : './upload-file', previous: '../' };
      }
    case 'additional-information':
      switch (currentStep) {
        case 'additional-documents':
          return { next: '../summary', previous: '../' };
        case 'summary':
          return { next: '../../', previous: '../../' };

        // first step paths
        default:
          return { next: changing ? './summary' : './additional-documents', previous: '../' };
      }
    case 'uncertainty-analysis':
      switch (currentStep) {
        case 'upload-file':
          return { next: '../summary', previous: '../' };
        case 'summary':
          return { next: '../../', previous: '../../' };

        // first step paths
        default:
          return { next: './upload-file', previous: '../' };
      }

    //this is used only in first page, the rest go through the guards
    case 'mmp-sub-installations':
    case 'mmp-methods':
    case 'mmp-procedures':
    case 'mmp-energy-flows':
      switch (currentStep) {
        default:
          return { next: './', previous: '../' };
      }
    case 'calculation': {
      switch (currentStep) {
        case 'sampling-analysis':
          return { next: changing ? '../' : '../sampling-plan', previous: '../' };
        case 'sampling-plan':
          return { next: changing ? '../' : '../appropriateness', previous: '../sampling-analysis' };
        case 'appropriateness':
          return { next: changing ? '../' : '../reconciliation', previous: '../sampling-plan' };
        case 'reconciliation':
          return { next: '../', previous: '../appropriateness' };
        // paths for category-tier
        case 'tranferred-co2-details':
          return { next: '../../', previous: changing ? '../../' : '../' };
        case 'default-value':
          return { next: '../analysis-method-used', previous: changing ? '../../' : '../' };
        case 'analysis-method-used':
          return { next: '../../', previous: changing ? '../../' : '../default-value' };

        // paths for "description", sub-summary pages and first step of sub-sections "activity-data" and "entry-step" path for every common sub-sections
        default:
          return { next: '../', previous: '../' };
      }
    }
    case 'measurement': {
      switch (currentStep) {
        case 'tranferred-co2-details':
          return { next: '../emissions', previous: changing ? '../summary' : '../' };
        case 'emissions':
          return {
            next: '../applied-standard',
            previous: changing ? '../summary' : hasChangePathFactor ? '../tranferred-co2-details' : '../',
          };
        case 'applied-standard':
          return { next: '../entry-step', previous: changing ? '../summary' : '../emissions' };
        case 'entry-step':
          return { next: '../default-value', previous: changing ? '../summary' : '../applied-standard' };
        case 'default-value':
          return { next: '../analysis-method-used', previous: changing ? '../summary' : '../entry-step' };
        case 'analysis-method-used':
          return { next: '../summary', previous: changing ? '../summary' : '../default-value' };
        case 'summary':
          return { next: '../../../', previous: '../../../' };

        // paths for first step of category tier
        default:
          return {
            next: hasChangePathFactor ? './tranferred-co2-details' : './emissions',
            previous: changing ? './summary' : '../../',
          };
      }
    }

    // one step case
    default:
      return !currentStep ? { next: './summary', previous: '../' } : { next: '../../', previous: '../../' };
  }
};

export const transformTaskPathToSubtaskName = (
  path: string,
): PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'] => {
  switch (path) {
    case 'calculation':
      return 'CALCULATION_CO2';

    default:
      return path
        .replaceAll('-', '_')
        .toUpperCase() as PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  }
};

export const nonLinearTasks: Array<
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'] | AboutVariationGroupKey
> = [
  'MANAGEMENT_PROCEDURES',
  'FUELS_AND_EQUIPMENT',
  'MMP_SUB_INSTALLATION',
  'FALLBACK',
  'CALCULATION_CO2',
  'MEASUREMENT_CO2',
  'TRANSFERRED_CO2_N2O',
  'CALCULATION_PFC',
  'MEASUREMENT_N2O',
  'INHERENT_CO2',
];

export const getPermitSectionsCompletedGroupStatusForReview = (
  sectionStatusKey: string,
  state: PermitApplicationState,
) => {
  const { permit, permitSectionsCompleted } = state;

  switch (sectionStatusKey) {
    case 'CALCULATION_CO2': {
      const calculationCategoryTierStatus =
        (
          permit.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
        )?.sourceStreamCategoryAppliedTiers?.map((_, i) =>
          resolvePermitSectionStatus(state, 'CALCULATION_CO2_Category_Tier', i),
        ) ?? [];

      return (
        !(
          permitSectionsCompleted.CALCULATION_CO2_Category_Tier ??
          calculationCategoryTierStatus.map((status) =>
            status === 'complete' ? true : status === 'in progress' ? false : undefined,
          )
        ).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Description ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Plan ?? [false]).some((status) => !status)
      );
    }
    case 'CALCULATION_CO2_Category_Tier':
      return (
        !(permitSectionsCompleted.CALCULATION_CO2_Activity_Data ?? [false])?.some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Biomass_Fraction ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Calorific ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Carbon_Content ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Category ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Conversion_Factor ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Emission_Factor ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.CALCULATION_CO2_Oxidation_Factor ?? [false]).some((status) => !status)
      );
    case 'MEASUREMENT_CO2': {
      const measurementCategoryTierStatus =
        (
          permit.monitoringApproaches?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach
        )?.emissionPointCategoryAppliedTiers?.map((_, i) =>
          resolvePermitSectionStatus(state, 'MEASUREMENT_CO2_Category_Tier', i),
        ) ?? [];

      return (
        !(
          permitSectionsCompleted.MEASUREMENT_CO2_Category_Tier?.length > 0
            ? permitSectionsCompleted.MEASUREMENT_CO2_Category_Tier
            : measurementCategoryTierStatus.map((status) =>
                status === 'complete' ? true : status === 'in progress' ? false : undefined,
              )
        ).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Description ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Emission ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Reference ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Gasflow ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Biomass ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Corroborating ?? [false]).some((status) => !status)
      );
    }
    case 'MEASUREMENT_CO2_Category_Tier':
      return (
        !(permitSectionsCompleted.MEASUREMENT_CO2_Category ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Measured_Emissions ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Applied_Standard ?? [false])?.some((status) => !status) &&
        !(permitSectionsCompleted.MEASUREMENT_CO2_Biomass_Fraction ?? [false]).some((status) => !status)
      );
    case 'FALLBACK':
      return (
        !(permitSectionsCompleted.FALLBACK_Category ?? [false])?.some((status) => !status) &&
        !(permitSectionsCompleted.FALLBACK_Description ?? [false]).some((status) => !status) &&
        !(permitSectionsCompleted.FALLBACK_Uncertainty ?? [false]).some((status) => !status)
      );
    case 'MMP_INSTALLATION_DESCRIPTION':
      return !(permitSectionsCompleted.mmpInstallationDescription ?? [false])?.some((status) => !status);
    case 'MMP_METHODS':
      return !(permitSectionsCompleted.mmpMethods ?? [false])?.some((status) => !status);
    case 'MMP_ENERGY_FLOWS':
      return !(permitSectionsCompleted.mmpEnergyFlows ?? [false])?.some((status) => !status);
    case 'MMP_PROCEDURES':
      return !(permitSectionsCompleted.mmpProcedures ?? [false])?.some((status) => !status);

    default:
      return permitSectionsCompleted[sectionStatusKey]?.[0] || false;
  }
};
