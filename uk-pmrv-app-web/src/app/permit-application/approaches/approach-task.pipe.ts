import { Pipe, PipeTransform } from '@angular/core';

import { iif, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { PermitMonitoringApproachSection } from 'pmrv-api';

@Pipe({
  name: 'monitoringApproachTask',
})
export class ApproachTaskPipe implements PipeTransform {
  constructor(private readonly store: PermitApplicationStore<PermitApplicationState>) {}

  transform(type: PermitMonitoringApproachSection['type'], currentPermit = true): Observable<any> {
    return iif(
      () => currentPermit,
      this.store.findTask(`monitoringApproaches.${type}`),
      this.store.findOriginalTask(`monitoringApproaches.${type}`),
    );
  }
}
