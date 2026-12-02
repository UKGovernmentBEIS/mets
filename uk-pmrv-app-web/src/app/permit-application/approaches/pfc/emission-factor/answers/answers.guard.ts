import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { CalculationOfPFCMonitoringApproach } from 'pmrv-api';

import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { isWizardComplete } from '../emission-factor-wizard';

@Injectable()
export class AnswersGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);

    return this.store.pipe(
      map((state) => {
        const wizardUrl = `/${baseUrl}/pfc/emission-factor`;
        const emissionFactor = (state.permit.monitoringApproaches.CALCULATION_PFC as CalculationOfPFCMonitoringApproach)
          ?.tier2EmissionFactor;

        return (
          (state.permitSectionsCompleted?.CALCULATION_PFC_Tier2EmissionFactor?.[0] &&
            this.router.parseUrl(wizardUrl.concat('/summary'))) ||
          isWizardComplete(emissionFactor) ||
          this.router.parseUrl(wizardUrl)
        );
      }),
    );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + 1).join('/')}`;
  }
}
