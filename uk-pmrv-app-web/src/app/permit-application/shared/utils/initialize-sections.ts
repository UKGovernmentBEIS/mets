import { categoryTierStatuses, staticStatuses } from '@permit-application/approaches/calculation/calculation-status';
import { fallbackStaticStatuses } from '@permit-application/approaches/fallback/fallback-status';
import {
  measurementCategoryTierStatuses,
  measurementCategoryTierStatusesBiomassFraction,
  measurementStaticStatuses,
} from '@permit-application/approaches/measurement/measurement-status';
import { isProductBenchmark } from '@permit-application/mmp-sub-installations/mmp-sub-installations-status';
import { mmpStatuses } from '@permit-application/monitoring-methodology-plan/mmp-status';
import { reviewGroupsTasks } from '@permit-application/review/utils/review.permit';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';

import { Permit } from 'pmrv-api';

import { resolvePermitSectionStatus } from './permit-section-status-resolver';
import {
  approachMapper,
  reviewSectionsCompletedStandardInitialized,
  sourceStreamMapper,
} from './sections-completed-maps';

export const initializeReviewSectionsCompleted = (state: PermitVariationState, features?: any) => {
  const { permit, reviewSectionsCompleted, permitSectionsCompleted } = state;

  let newReviewSectionsCompleted: { [x: string]: boolean } =
    reviewSectionsCompletedStandardInitialized(reviewSectionsCompleted);
  for (const [key, value] of Object.entries(permit)) {
    if (value && key === 'monitoringApproaches') {
      for (const k of Object.keys(value)) {
        newReviewSectionsCompleted = {
          ...newReviewSectionsCompleted,
          [k]: permitSectionsCompleted?.[k]?.every((status) => !!status)
            ? (reviewSectionsCompleted?.[k] ?? true)
            : (reviewSectionsCompleted?.[k] ?? resolvePermitSectionStatus(state, k) === 'complete')
              ? true
              : (reviewSectionsCompleted?.[k] ?? resolvePermitSectionStatus(state, k) === 'not started')
                ? undefined
                : (reviewSectionsCompleted?.[k] ?? false),
        };
      }
    }

    if (
      key === 'monitoringMethodologyPlans' &&
      permit?.monitoringMethodologyPlans?.exist &&
      features?.['digitized-mmp']
    ) {
      mmpStatuses.forEach((str) => {
        permit?.monitoringMethodologyPlans?.digitizedPlan
          ? (newReviewSectionsCompleted[str] = permitSectionsCompleted?.[str]?.every((status) => !!status)
              ? (reviewSectionsCompleted?.[str] ?? true)
              : resolvePermitSectionStatus(state, str) === 'complete'
                ? true
                : resolvePermitSectionStatus(state, str) === 'not started'
                  ? undefined
                  : false)
          : (newReviewSectionsCompleted[str] = false);
      });
    }
  }

  return newReviewSectionsCompleted;
};

export const initializePermitSectionsCompleted = (permit: Permit, features?: any): { [x: string]: boolean[] } => {
  let sectionsCompleted: { [x: string]: boolean[] } = Object.assign({});
  let subSectionsCompleted: { [x: string]: boolean[] } = Object.assign({});

  for (const [key, value] of Object.entries(permit)) {
    if (value !== null && value !== undefined) {
      if (key === 'monitoringApproaches') {
        for (const k of Object.keys(value)) {
          subSectionsCompleted = {
            ...monitoringApproaches(value[k], subSectionsCompleted, approachMapper[k]),
            ...sourceStreamCategoryAppliedTiers(
              value[k],
              subSectionsCompleted,
              sourceStreamMapper[k],
              'sourceStreamCategoryAppliedTiers',
            ),
            ...sourceStreamCategoryAppliedTiers(
              value[k],
              subSectionsCompleted,
              sourceStreamMapper[k],
              'emissionPointCategoryAppliedTiers',
            ),
          };
        }
      }

      if (
        key === 'monitoringMethodologyPlans' &&
        permit?.monitoringMethodologyPlans?.exist &&
        features?.['digitized-mmp']
      ) {
        mmpStatuses.forEach((str) => {
          permit?.monitoringMethodologyPlans?.digitizedPlan
            ? (sectionsCompleted[str] = [true])
            : (sectionsCompleted[str] = [false]);
        });
        sectionsCompleted['MMP_SUB_INSTALLATION_Product_Benchmark'] = [];
        sectionsCompleted['MMP_SUB_INSTALLATION_Fallback_Approach'] = [];

        permit?.monitoringMethodologyPlans?.digitizedPlan?.subInstallations?.forEach((subInstallation) => {
          if (isProductBenchmark(subInstallation?.subInstallationType)) {
            sectionsCompleted['MMP_SUB_INSTALLATION_Product_Benchmark'].push(true);
          } else {
            sectionsCompleted['MMP_SUB_INSTALLATION_Fallback_Approach'].push(true);
          }
        });

        sectionsCompleted['mmpMethods'] = [true];
        sectionsCompleted['mmpInstallationDescription'] = [true];
        sectionsCompleted['mmpProcedures'] = [true];
        sectionsCompleted['mmpEnergyFlows'] = [true];
      }

      sectionsCompleted = {
        ...sectionsCompleted,
        ...subSectionsCompleted,
        [key]: [true],
      };
    } else {
      sectionsCompleted = { ...sectionsCompleted, [key]: [false] };
    }
  }
  // new sections for permit redesign
  sectionsCompleted = {
    ...sectionsCompleted,
    PERMIT_TYPE: sectionsCompleted.PERMIT_TYPE || [true],
    INSTALLATION_DETAILS: sectionsCompleted.INSTALLATION_DETAILS || [
      (reviewGroupsTasks['INSTALLATION_DETAILS'] as Array<string>)?.every((task) => sectionsCompleted?.[task][0]),
    ],
    MANAGEMENT_PROCEDURES: sectionsCompleted.MANAGEMENT_PROCEDURES || [
      (reviewGroupsTasks['MANAGEMENT_PROCEDURES'] as Array<string>)?.every((task) => sectionsCompleted?.[task][0]),
    ],
    FUELS_AND_EQUIPMENT: sectionsCompleted.FUELS_AND_EQUIPMENT || [
      (reviewGroupsTasks['FUELS_AND_EQUIPMENT'].filter((task) => task !== 'siteDiagrams') as Array<string>)?.every(
        (task) => sectionsCompleted?.[task][0],
      ),
    ],
    DEFINE_MONITORING_APPROACHES: sectionsCompleted.DEFINE_MONITORING_APPROACHES || [
      (reviewGroupsTasks['DEFINE_MONITORING_APPROACHES'] as Array<string>)?.every(
        (task) => sectionsCompleted?.[task][0],
      ),
    ],
    MONITORING_METHODOLOGY_PLAN: sectionsCompleted.MONITORING_METHODOLOGY_PLAN || [
      (reviewGroupsTasks['MONITORING_METHODOLOGY_PLAN'] as Array<string>)?.every(
        (task) => sectionsCompleted?.[task][0],
      ),
    ],
    UNCERTAINTY_ANALYSIS: sectionsCompleted.UNCERTAINTY_ANALYSIS || [
      (reviewGroupsTasks['UNCERTAINTY_ANALYSIS'] as Array<string>)?.every(
        (task) => (sectionsCompleted?.[task] ?? [false])[0],
      ),
    ],
    ADDITIONAL_INFORMATION: sectionsCompleted.ADDITIONAL_INFORMATION || [
      (reviewGroupsTasks['ADDITIONAL_INFORMATION'] as Array<string>)?.every(
        (task) => (sectionsCompleted?.[task] ?? [false])[0],
      ),
    ],
    CONFIDENTIALITY_STATEMENT: sectionsCompleted.CONFIDENTIALITY_STATEMENT || [
      (reviewGroupsTasks['CONFIDENTIALITY_STATEMENT'] as Array<string>)?.every(
        (task) => (sectionsCompleted?.[task] ?? [false])[0],
      ),
    ],
    ...(permit.monitoringApproaches?.CALCULATION_CO2
      ? {
          CALCULATION_CO2: sectionsCompleted.CALCULATION_CO2 || [
            [...categoryTierStatuses, ...staticStatuses]?.every((task) => (sectionsCompleted?.[task] ?? [false])[0]),
          ],
          CALCULATION_CO2_Category_Tier:
            sectionsCompleted.CALCULATION_CO2_Category_Tier ||
            sectionsCompleted.CALCULATION_CO2_Category?.map((status) => status) ||
            [],
        }
      : undefined),
    ...(permit.monitoringApproaches?.MEASUREMENT_CO2
      ? {
          MEASUREMENT_CO2: sectionsCompleted.MEASUREMENT_CO2 || [
            [
              ...measurementStaticStatuses,
              ...measurementCategoryTierStatuses,
              ...(features?.wastePermitEnabled ? measurementCategoryTierStatusesBiomassFraction : []),
            ]?.every((task) => (sectionsCompleted?.[task] ?? [false])[0]),
          ],
          MEASUREMENT_CO2_Category_Tier:
            sectionsCompleted.MEASUREMENT_CO2_Category_Tier ||
            sectionsCompleted.MEASUREMENT_CO2_Category?.map((status) => status) ||
            [],
        }
      : undefined),
    ...(permit.monitoringApproaches?.FALLBACK
      ? {
          FALLBACK: sectionsCompleted.FALLBACK || [
            [...fallbackStaticStatuses, 'FALLBACK_Category']?.every((task) =>
              (sectionsCompleted?.[task] ?? [true, false]).every((status) => status),
            ),
          ],
        }
      : undefined),
  };

  return sectionsCompleted;
};

const monitoringApproaches = (value: any, subSectionsCompleted: { [x: string]: boolean[] }, map: any) => {
  if (value) {
    for (const [k, values] of Object.entries(value)) {
      if (k !== 'type' && map && map[k]) {
        if (!Array.isArray(values)) {
          subSectionsCompleted = {
            ...subSectionsCompleted,
            [map[k]]: [true],
          };
        } else {
          for (const v of values) {
            if (v && k !== 'sourceStreamCategoryAppliedTiers' && k !== 'emissionPointCategoryAppliedTiers') {
              if (!subSectionsCompleted[map[k]]) {
                subSectionsCompleted[map[k]] = [];
              }
              subSectionsCompleted[map[k]].push(true);
            }
          }
        }
      }
    }
    return subSectionsCompleted;
  }
};

const sourceStreamCategoryAppliedTiers = (
  value: any,
  subSectionsCompleted: { [x: string]: boolean[] },
  map: any,
  type: 'sourceStreamCategoryAppliedTiers' | 'emissionPointCategoryAppliedTiers',
) => {
  if (value && value[type] && map) {
    const soureStreams = value[type];

    for (const source of soureStreams) {
      for (const [key, value] of Object.entries(source)) {
        if (value) {
          if (!subSectionsCompleted[map[key]]) {
            subSectionsCompleted[map[key]] = [];
          }
          subSectionsCompleted[map[key]].push(true);
        }
      }
    }
    return subSectionsCompleted;
  }
};
