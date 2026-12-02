import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Router } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

import { getPermitWizardStep } from '.';

const pathUpToAndIncluding = (snapshot: ActivatedRouteSnapshot): Array<string> =>
  snapshot.pathFromRoot
    .flatMap((ancestor) => ancestor.url.map((segment) => segment.path))
    .filter((segment) => !!segment);

export const permitInstallationBacklinkResolver: ResolveFn<string> = (route) => {
  const router = inject(Router);
  const firstStepUrl = pathUpToAndIncluding(route.parent);
  const currentStepUrl = pathUpToAndIncluding(route);
  const firstStepPath = firstStepUrl[firstStepUrl.length - 1];
  const currentStepPath = currentStepUrl[currentStepUrl.length - 1];
  const isFirstStep = currentStepPath === firstStepPath;
  const { previous } = getPermitWizardStep(firstStepPath, isFirstStep ? undefined : currentStepPath) ?? {};

  return router.currentNavigation().extras?.state?.changing ? `${isFirstStep ? './' : '../'}summary` : previous;
};

export const fuelsAndEquipmentRedirectResolver: ResolveFn<string> = () => {
  const router = inject(Router);
  const changing = router.currentNavigation().extras.state?.changing;
  return changing ? '../..' : '../';
};

export const fallbackCategoryResolver: ResolveFn<string> = () => {
  const router = inject(Router);
  const changing = router.currentNavigation().extras.state?.changing;
  return changing ? './summary' : '../../../';
};

export const permitApproachTierRedirectResolver: ResolveFn<string> = (route) => {
  const router = inject(Router);
  const changing = router.currentNavigation().extras.state?.changing;
  const paths = route.pathFromRoot.map((segment) => segment.routeConfig?.path).filter((path) => !!path);
  const subSummaryIndexPath = paths.indexOf('category-tier/:index');
  const approach = paths[subSummaryIndexPath - 1];
  const firstStepPath = approach === 'measurement' ? 'category-tier/:index' : paths[subSummaryIndexPath + 1];
  const isFirstStepPage = firstStepPath === paths[paths.length - 1];
  const currentStepPath = paths[paths.length - 1];
  const { previous } =
    getPermitWizardStep(
      approach,
      isFirstStepPage ? undefined : currentStepPath,
      changing,
      getChangePathFactor(approach, currentStepPath, +route.params?.index),
    ) ?? {};

  if (approach === 'measurement') {
    return previous;
  } else {
    return changing ? (isFirstStepPage ? '../' : '../../') : previous;
  }
};

const getChangePathFactor = (approach: string, currentStepPath: string, index: number) => {
  const store = inject(PermitApplicationStore);
  const measurementApproach = store.getState().permit.monitoringApproaches
    ?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach;

  return approach === 'measurement' && currentStepPath === 'emissions'
    ? measurementApproach?.emissionPointCategoryAppliedTiers[index]?.emissionPointCategory?.transfer
        ?.entryAccountingForTransfer
    : false;
};

export const permitInstallationDeterminationBacklinkResolver: ResolveFn<string> = (route) => {
  const currentStepUrl = pathUpToAndIncluding(route);
  const isIssuancePermitFlow = !!currentStepUrl.find((path) => path === 'permit-issuance');

  return isIssuancePermitFlow ? '../' : '../../';
};
