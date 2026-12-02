import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { InstallationConnection } from 'pmrv-api';

@Component({
  selector: 'app-permit-mmp-connection-delete',
  imports: [SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './connection-delete.component.html',
  styles: `
    .nowrap {
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpConnectionDeleteComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);

  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));

  connection$ = combineLatest([this.store.getTask('monitoringMethodologyPlans'), this.route.paramMap]).pipe(
    map(([monitoringMethodologyPlans, paramMap]) =>
      monitoringMethodologyPlans?.digitizedPlan?.installationDescription?.connections?.find(
        (connection) => connection.connectionNo === paramMap.get('connectionIndex'),
      ),
    ),
  );

  delete(): void {
    combineLatest([this.permitTask$, this.store])
      .pipe(
        first(),
        switchMap(([permitTask, state]) =>
          this.store.patchTask(
            permitTask,
            {
              ...state.permit.monitoringMethodologyPlans,
              digitizedPlan: {
                ...state.permit.monitoringMethodologyPlans?.digitizedPlan,
                installationDescription: {
                  ...state.permit.monitoringMethodologyPlans?.digitizedPlan?.installationDescription,
                  connections: this.reIndexConnectionsAndRemove(
                    state.permit.monitoringMethodologyPlans?.digitizedPlan?.installationDescription?.connections,
                    this.route.snapshot.paramMap.get('connectionIndex'),
                  ),
                },
              },
            },
            true,
            'mmpInstallationDescription',
          ),
        ),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate(['../..'], { relativeTo: this.route }));
  }

  reIndexConnectionsAndRemove(connections: InstallationConnection[], index: string) {
    connections.splice(+index, 1);

    return connections.map((conn, index) => {
      return { ...conn, connectionNo: index + '' };
    });
  }
}
