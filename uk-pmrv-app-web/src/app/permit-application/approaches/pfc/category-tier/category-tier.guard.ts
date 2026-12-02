import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { PFCSourceStreamCategoryAppliedTier } from 'pmrv-api';

import { PermitApplicationState } from '../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../store/permit-application.store';

@Injectable()
export class CategoryTierGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const index = Number(route.paramMap.get('index'));
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);
    return this.store
      .findTask<
        PFCSourceStreamCategoryAppliedTier[]
      >('monitoringApproaches.CALCULATION_PFC.sourceStreamCategoryAppliedTiers')
      .pipe(
        map(
          (tiers) =>
            (tiers && (!!tiers[index] || tiers.length === index)) ||
            (!tiers && index === 0) ||
            this.router.parseUrl(`/${baseUrl}/pfc`),
        ),
      );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + 1).join('/')}`;
  }
}
