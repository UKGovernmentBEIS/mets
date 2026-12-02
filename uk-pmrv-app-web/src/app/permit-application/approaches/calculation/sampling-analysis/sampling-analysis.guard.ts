import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';

const pathUpToAndIncluding = (snapshot: ActivatedRouteSnapshot): string => {
  return snapshot.pathFromRoot
    .flatMap((ancestor) => ancestor.url.map((segment) => segment.path))
    .filter((segment) => !!segment)
    .join('/');
};

export const samplingAnalysisGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const store = inject(PermitApplicationStore);
  const { changing, notification } = router.currentNavigation().extras?.state ?? {};
  const index = Number(route.paramMap?.get('index'));
  const statusKey = route.data.statusKey;
  const wizardIsCompleted = store.isWizardCompleted(statusKey, index);
  const sectionRoute = route?.parent ?? route;
  const summaryUrl = pathUpToAndIncluding(sectionRoute);

  return (
    changing ||
    !wizardIsCompleted ||
    (wizardIsCompleted && router.navigate([summaryUrl], { state: { notification } })) ||
    true
  );
};
