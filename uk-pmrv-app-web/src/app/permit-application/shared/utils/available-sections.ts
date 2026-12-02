import { mmpStatuses } from '@permit-application/monitoring-methodology-plan/mmp-status';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import { findAmendedStatusKeysByReviewGroups } from '../../amend/amend';
import { PermitApplicationState } from '../../store/permit-application.state';
import { amendRequestTaskTypes } from './permit';

export const getAvailableSections = (state: PermitApplicationState): string[] => {
  return [
    ...getTasks(),
    ...getPermitV2Tasks(state.permitSectionsCompleted),
    ...(state.permit?.monitoringMethodologyPlans?.exist && state?.features?.['digitized-mmp']
      ? [...mmpStatuses, 'MONITORING_METHODOLOGY_PLAN']
      : ['MONITORING_METHODOLOGY_PLAN']),
    ...Object.keys(state.permit?.monitoringApproaches ?? {}),
    ...(amendRequestTaskTypes.includes(state.requestTaskType)
      ? findAmendedStatusKeysByReviewGroups(
          Object.keys(
            state.reviewGroupDecisions,
          ) as PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'][],
        )
      : []),
  ];
};

const getTasks = (): string[] => {
  const tasks = [
    'abbreviations',
    'additionalDocuments',
    'confidentialityStatement',
    'emissionPoints',
    'emissionSources',
    'emissionSummaries',
    'environmentalPermitsAndLicences',
    'estimatedAnnualEmissions',
    'installationDescription',
    'measurementDevicesOrMethods',
    'monitoringApproaches',
    'monitoringMethodologyPlans',
    'regulatedActivities',
    'siteDiagrams',
    'sourceStreams',
    'uncertaintyAnalysis',
    'monitoringReporting',
    'assignmentOfResponsibilities',
    'monitoringPlanAppropriateness',
    'dataFlowActivities',
    'qaDataFlowActivities',
    'reviewAndValidationOfData',
    'assessAndControlRisk',
    'qaMeteringAndMeasuringEquipment',
    'correctionsAndCorrectiveActions',
    'controlOfOutsourcedActivities',
    'recordKeepingAndDocumentation',
    'environmentalManagementSystem',
  ];

  return tasks;
};

const getPermitV2Tasks = (permitSectionsCompleted: PermitApplicationState['permitSectionsCompleted']) => {
  return [
    permitSectionsCompleted.PERMIT_TYPE ? 'PERMIT_TYPE' : null,
    permitSectionsCompleted.INSTALLATION_DETAILS ? 'INSTALLATION_DETAILS' : null,
    permitSectionsCompleted.FUELS_AND_EQUIPMENT ? 'FUELS_AND_EQUIPMENT' : null,
    permitSectionsCompleted.DEFINE_MONITORING_APPROACHES ? 'DEFINE_MONITORING_APPROACHES' : null,
    permitSectionsCompleted.UNCERTAINTY_ANALYSIS ? 'UNCERTAINTY_ANALYSIS' : null,
    permitSectionsCompleted.MANAGEMENT_PROCEDURES ? 'MANAGEMENT_PROCEDURES' : null,
    permitSectionsCompleted.ADDITIONAL_INFORMATION ? 'ADDITIONAL_INFORMATION' : null,
    permitSectionsCompleted.CONFIDENTIALITY_STATEMENT ? 'CONFIDENTIALITY_STATEMENT' : null,
  ].filter((status) => !!status);
};
