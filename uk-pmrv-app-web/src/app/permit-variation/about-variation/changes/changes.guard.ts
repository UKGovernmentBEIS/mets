import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { PermitVariationStore } from '../../store/permit-variation.store';

@Injectable({
  providedIn: 'root',
})
export class ChangesGuard {
  constructor(
    private readonly router: Router,
    private readonly store: PermitVariationStore,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): true | Observable<true | UrlTree> {
    const isReview = this.router.currentNavigation().finalUrl?.toString().split('/').slice(1).includes('review');

    return (
      this.router.currentNavigation().extras?.state?.changing ||
      this.store.pipe(
        map((permitState) => {
          const taskId = route.paramMap.get('taskId');
          const wizardBaseUrl = `/permit-variation/${taskId}${isReview ? '/review' : ''}/about-variation`;

          const permitVariationDetails = permitState?.permitVariationDetails;

          return (
            this.router.currentNavigation().extras?.state?.changing ||
            (permitVariationDetails?.reason &&
              permitVariationDetails?.modifications &&
              this.router.parseUrl(wizardBaseUrl.concat('/summary'))) ||
            (permitVariationDetails?.reason && !permitVariationDetails?.modifications) ||
            this.router.parseUrl(wizardBaseUrl)
          );
        }),
      )
    );
  }
}
