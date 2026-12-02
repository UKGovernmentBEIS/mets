import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';

import { resolvePermitSectionStatus } from '@permit-application/shared/utils';
import { PermitApplicationStore } from '@permit-application/store';

import { measurementStatusKeyTosubtaskUrlParamMapper } from '../category-tier';

const pathUpToAndIncluding = (snapshot: ActivatedRouteSnapshot): string =>
  snapshot.pathFromRoot
    .flatMap((ancestor) => ancestor.url.map((segment) => segment.path))
    .filter((segment) => !!segment)
    .join('/');

export const categoryTierWizardStepGuard: CanActivateFn = (route, state) => {
  const store = inject(PermitApplicationStore);
  const router = inject(Router);
  const wizardFirstStepPath = pathUpToAndIncluding(route.parent);
  const subSummaryPath = `${wizardFirstStepPath}/summary`;
  const isCurrentSummaryPage = state.url.substring(1) === subSummaryPath;
  const wizardIsCompleted = !Object.keys(measurementStatusKeyTosubtaskUrlParamMapper)
    .map((statusKey) => resolvePermitSectionStatus(store.getState(), statusKey, route.params.index))
    .find((status) => status !== 'complete');

  return (
    router.currentNavigation().extras?.state?.changing ||
    (!wizardIsCompleted && !isCurrentSummaryPage) ||
    (!wizardIsCompleted && isCurrentSummaryPage && router.parseUrl(wizardFirstStepPath)) ||
    (wizardIsCompleted && !isCurrentSummaryPage && router.parseUrl(subSummaryPath)) ||
    true
  );
};
