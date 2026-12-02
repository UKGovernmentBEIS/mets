import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { resolvePermitSectionStatus, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

@Injectable()
export class PermitCalculationTransferredCO2DetailsGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.store.pipe(
      map((state) => {
        const index = Number(route.paramMap.get('index'));
        const taskId = Number(route.paramMap.get('taskId'));
        const tiers = (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
          ?.sourceStreamCategoryAppliedTiers;
        const baseUrl = this.getUrlUntilTaskId(route, taskId);
        const statusKey = route?.data?.statusKey;
        const sectionIsCompleted = resolvePermitSectionStatus(this.store.getState(), statusKey, index) === 'complete';

        return (
          this.router.currentNavigation().extras?.state?.changing ||
          (sectionIsCompleted && this.router.parseUrl(`/${baseUrl}/calculation/category-tier/${index}`)) ||
          tiers[index]?.sourceStreamCategory?.transfer?.entryAccountingForTransfer ||
          this.router.parseUrl(`/${baseUrl}/calculation/category-tier/${index}/category`)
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
