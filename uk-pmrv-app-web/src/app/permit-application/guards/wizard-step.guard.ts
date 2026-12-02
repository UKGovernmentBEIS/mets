import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';

import { transformTaskPathToSubtaskName } from '@permit-application/shared/utils';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';

// The section route (eg. 'permit-type', 'installation-details') is always the parent of the
// wizardStepGuard-guarded leaf route ('', 'summary', or another step within the section) -
// walk up from root collecting each ancestor's own matched URL segments so this works regardless
// of how deep the section sits under the current URL (task-based vs action-based review, account/
// workflow prefixes, etc.) instead of assuming a fixed number of segments before it.
const pathUpToAndIncluding = (snapshot: ActivatedRouteSnapshot): string =>
  snapshot.pathFromRoot
    .flatMap((ancestor) => ancestor.url.map((segment) => segment.path))
    .filter((segment) => !!segment)
    .join('/');

export const wizardStepGuard: CanActivateFn = (route, state) => {
  const store = inject(PermitApplicationStore);
  const router = inject(Router);
  const sectionRoute = route.parent ?? route;
  const subtask = sectionRoute.routeConfig?.path ?? sectionRoute.url[sectionRoute.url.length - 1]?.path;
  const wizardIsCompleted = store.isWizardCompleted(transformTaskPathToSubtaskName(subtask));
  const wizardFirstStep = pathUpToAndIncluding(sectionRoute);
  const summaryUrl = `/${wizardFirstStep}/summary`;
  const isCurrentSummaryPage = state.url.includes(summaryUrl);

  return (
    router.currentNavigation().extras?.state?.changing ||
    (!wizardIsCompleted && !isCurrentSummaryPage) ||
    (!wizardIsCompleted && isCurrentSummaryPage && router.parseUrl(wizardFirstStep)) ||
    (wizardIsCompleted && !isCurrentSummaryPage && router.parseUrl(summaryUrl)) ||
    true
  );
};
