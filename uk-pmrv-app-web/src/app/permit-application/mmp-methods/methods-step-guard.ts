import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';

import { hasTwoOrMoreSubInstallationsCompleted, isMethodsWizardCompleted } from './mmp-methods';

@Injectable()
export class MMPMethodsStepGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const isSummaryPage = this.router.getCurrentNavigation().finalUrl.toString().split('/').at(-1) === 'summary';
    const isReview = this.router.getCurrentNavigation().finalUrl?.toString().split('/').slice(1).includes('review');
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);

    return (
      this.router.getCurrentNavigation().extras?.state?.changing ||
      this.store.pipe(
        map((state) => {
          if (isSummaryPage) {
            return (
              isMethodsWizardCompleted(state) ||
              this.router.parseUrl(
                `/${baseUrl}${isReview ? '/review' : ''}/mmp-methods${hasTwoOrMoreSubInstallationsCompleted(state) ? '' : '/avoid-double-count'}`,
              )
            );
          } else {
            return (
              !isMethodsWizardCompleted(state) ||
              this.router.parseUrl(`/${baseUrl}${isReview ? '/review' : ''}/mmp-methods/summary`)
            );
          }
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
