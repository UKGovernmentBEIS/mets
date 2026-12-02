import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { first, map, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

@Injectable()
export class PermitMeasurementDeviceDetailsGuard {
  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const taskId = Number(route.paramMap.get('taskId'));
    const baseUrl = this.getUrlUntilTaskId(route, taskId);
    const isReview = this.router.getCurrentNavigation().finalUrl?.toString().split('/').slice(1).includes('review');

    return this.store.getTask('measurementDevicesOrMethods').pipe(
      first(),
      map(
        (measurementDevicesOrMethods) =>
          measurementDevicesOrMethods.some(
            (measurementDevice) => measurementDevice.id === route.paramMap.get('deviceId'),
          ) || this.router.parseUrl(`/${baseUrl}${isReview ? '/review' : ''}/fuels-and-equipment/measurement-devices`),
      ),
    );
  }

  getUrlUntilTaskId(route: ActivatedRouteSnapshot, taskId: string | number): string {
    const segments = route.pathFromRoot.flatMap((snapshot) => snapshot.url).map((segment) => segment.path);

    const taskIdPosition = segments.indexOf(taskId.toString());

    return `/${segments.slice(0, taskIdPosition + 1).join('/')}`;
  }
}
