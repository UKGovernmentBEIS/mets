import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { reviewRequestTaskTypes } from '@permit-application/shared/utils';

import { FallbackMonitoringApproach } from 'pmrv-api';

import { PermitApplicationState } from '../../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../../store/permit-application.store';
import { FALLBACKCategoryTierSubtaskStatus } from '../../../fallback-status';

@Injectable()
export class CategorySummaryGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);

    return this.store.pipe(
      map((state) => {
        const index = Number(route.paramMap.get('index'));
        const tiers = (state.permit.monitoringApproaches.FALLBACK as FallbackMonitoringApproach)
          ?.sourceStreamCategoryAppliedTiers;

        return (
          (tiers && !!tiers[index] && FALLBACKCategoryTierSubtaskStatus(state, index) === 'complete') ||
          (tiers && FALLBACKCategoryTierSubtaskStatus(state, index) === 'in progress') ||
          this.router.parseUrl(`/${baseUrl}/fall-back/category-tier/${index}/category`)
        );
      }),
    );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);
    const isReviewTask = reviewRequestTaskTypes.includes(this.store.getState().requestTaskType);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + (isReviewTask ? 2 : 1)).join('/')}`;
  }
}
