import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

@Injectable()
export class PermitApproachCategoryTierWizardStepGuard {
  constructor(
    private readonly router: Router,
    private readonly store: PermitApplicationStore<PermitApplicationState>,
  ) {}

  pathUpToAndIncluding(snapshot: ActivatedRouteSnapshot): string {
    return snapshot.pathFromRoot
      .flatMap((ancestor) => ancestor.url.map((segment) => segment.path))
      .filter((segment) => !!segment)
      .join('/');
  }

  canActivate(route: ActivatedRouteSnapshot): true | Observable<true | UrlTree> {
    return (
      this.router.currentNavigation().extras?.state?.changing ||
      this.store.pipe(
        map(() => {
          const index = Number(route.paramMap?.get('index'));
          const statusKey = route.data.statusKey;
          const permitTask = route.data.permitTask;
          const wizardIsCompleted = this.store.isWizardCompleted(statusKey, index);
          const sectionRoute = permitTask === 'CALCULATION_CO2' ? route?.parent.parent : (route?.parent ?? route);
          const summaryUrl = `${this.pathUpToAndIncluding(sectionRoute)}${permitTask === 'CALCULATION_CO2' ? '' : '/summary'}`;

          return !wizardIsCompleted || (wizardIsCompleted && this.router.parseUrl(summaryUrl)) || true;
        }),
      )
    );
  }
}
