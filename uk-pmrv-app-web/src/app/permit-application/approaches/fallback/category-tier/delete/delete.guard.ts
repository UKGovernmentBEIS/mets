import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { FallbackSourceStreamCategoryAppliedTier } from 'pmrv-api';

import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';

@Injectable()
export class DeleteGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);
    const isReview = this.router.getCurrentNavigation().finalUrl?.toString().split('/').slice(1).includes('review');

    return this.store
      .findTask<
        FallbackSourceStreamCategoryAppliedTier[]
      >('monitoringApproaches.FALLBACK.sourceStreamCategoryAppliedTiers')
      .pipe(
        map(
          (tiers) =>
            (tiers && !!tiers[Number(route.paramMap.get('index'))]) ||
            this.router.parseUrl(`/${baseUrl}${isReview ? '/review' : ''}/fall-back`),
        ),
      );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + 1).join('/')}`;
  }
}
