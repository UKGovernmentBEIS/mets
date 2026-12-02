import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { isFallbackApproachComplete } from '@permit-application/mmp-sub-installations/mmp-sub-installations-status';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';

@Injectable()
export class MMPSubInstallationsFallbackStepGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const subInstallationNo = Number(route.paramMap.get('subInstallationNo'));
    const isReview = this.router.getCurrentNavigation().finalUrl?.toString().split('/').slice(1).includes('review');
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);

    return (
      this.router.getCurrentNavigation().extras?.state?.changing ||
      this.store.pipe(
        map((state) => {
          return (
            !isFallbackApproachComplete(
              state?.permit?.monitoringMethodologyPlans?.digitizedPlan?.subInstallations?.[subInstallationNo],
            ) ||
            this.router.parseUrl(
              `/${baseUrl}${isReview ? '/review' : ''}/mmp-sub-installations/fallback/${subInstallationNo}/summary`,
            )
          );
        }),
      )
    );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + 1).join('/')}`;
  }
}
