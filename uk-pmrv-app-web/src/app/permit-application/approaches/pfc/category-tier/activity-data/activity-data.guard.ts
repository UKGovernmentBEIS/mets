import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { map, Observable } from 'rxjs';

import { CalculationOfPFCMonitoringApproach } from 'pmrv-api';

import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { categoryTierSubtaskStatus } from '../../pfc-status';
import { isWizardComplete } from './activity-data-wizard';

@Injectable()
export class ActivityDataGuard {
  constructor(
    private readonly router: Router,
    private readonly store: PermitApplicationStore<PermitApplicationState>,
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
  ): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    return (
      this.router.getCurrentNavigation().extras?.state?.changing ||
      this.store.pipe(
        map((permitState) => {
          const index = route.paramMap.get('index');
          const taskId = Number(route.paramMap.get('taskId'));
          const baseUrl = this.getUrlUntilTaskId(route, taskId);

          const wizardUrl = `/${baseUrl}/pfc/category-tier/${index}/activity-data`;
          const activityData = (
            permitState.permit.monitoringApproaches.CALCULATION_PFC as CalculationOfPFCMonitoringApproach
          )?.sourceStreamCategoryAppliedTiers?.[index]?.activityData;
          const taskStatus = categoryTierSubtaskStatus(permitState, route.data.statusKey, Number(index));

          return (
            (taskStatus === 'complete' && this.router.parseUrl(wizardUrl.concat('/summary'))) ||
            (isWizardComplete(activityData) && this.router.parseUrl(wizardUrl.concat('/answers'))) ||
            true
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
