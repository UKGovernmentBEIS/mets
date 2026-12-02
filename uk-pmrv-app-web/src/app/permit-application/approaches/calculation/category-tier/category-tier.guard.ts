import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { resolvePermitSectionStatus, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationSourceStreamCategoryAppliedTier } from 'pmrv-api';

@Injectable()
export class PermitCalculationCategoryTierGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const index = Number(route.paramMap.get('index'));
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);
    const statusKey = route?.data?.statusKey;
    const sectionIsCompleted = resolvePermitSectionStatus(this.store.getState(), statusKey, index) === 'complete';

    return this.store
      .findTask<
        CalculationSourceStreamCategoryAppliedTier[]
      >('monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers')
      .pipe(
        map(
          (tiers) =>
            this.router.currentNavigation().extras?.state?.changing ||
            (!sectionIsCompleted && tiers && (!!tiers[index] || tiers.length === index)) ||
            (!sectionIsCompleted && !tiers && index === 0) ||
            (sectionIsCompleted && this.router.parseUrl(`/${baseUrl}/calculation/category-tier/${index}`)) ||
            this.router.parseUrl(`/${baseUrl}/calculation/category-tier/${index}`),
        ),
      );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + (isReviewTask ? 2 : 1)).join('/')}`;
  }
}
