import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, createUrlTreeFromSnapshot, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { FallbackSourceStreamCategoryAppliedTier } from 'pmrv-api';

import { PermitApplicationState } from '../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../store/permit-application.store';
@Injectable()
export class CategoryTierGuard {
  constructor(private readonly store: PermitApplicationStore<PermitApplicationState>) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const index = Number(route.paramMap.get('index'));

    return this.store
      .findTask<
        FallbackSourceStreamCategoryAppliedTier[]
      >('monitoringApproaches.FALLBACK.sourceStreamCategoryAppliedTiers')
      .pipe(
        map(
          (tiers) =>
            (tiers && (!!tiers[index] || tiers.length === index)) ||
            (!tiers && index === 0) ||
            createUrlTreeFromSnapshot(route, ['../../../']),
        ),
      );
  }
}
