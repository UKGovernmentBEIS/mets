import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils/permit';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { ConnectionEntityTypePipe, ConnectionFlowDirectionTypePipe, ConnectionTypePipe } from '../pipes';
import {
  connectionsAddFormFactory,
  connectionTypeOptions,
  entityTypeOptions,
  flowDirectionOptions,
} from './connection-details-form.provider';

@Component({
  selector: 'app-permit-mmp-connection-details',
  imports: [
    SharedModule,
    ConnectionEntityTypePipe,
    ConnectionTypePipe,
    ConnectionFlowDirectionTypePipe,
    PermitTaskComponent,
  ],
  templateUrl: './connection-details.component.html',
  providers: [connectionsAddFormFactory],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpConnectionDetailsComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  requestTaskType$ = this.store.pipe(map((response) => reviewRequestTaskTypes.includes(response.requestTaskType)));
  isEditing$ = this.route.paramMap.pipe(map((paramMap) => paramMap.get('connectionIndex') != null));
  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  entityTypeOptions = entityTypeOptions;
  connectionTypeOptions = connectionTypeOptions;
  flowDirectionOptions = flowDirectionOptions;

  onSubmit(): void {
    combineLatest([this.permitTask$, this.store, this.route.paramMap])
      .pipe(
        first(),
        switchMap(([permitTask, state, paramMap]) => {
          const installationDescription =
            state.permit?.monitoringMethodologyPlans?.digitizedPlan?.installationDescription;

          const connections = installationDescription && installationDescription?.connections;

          return this.store
            .patchTask(
              permitTask,
              {
                ...state.permit.monitoringMethodologyPlans,
                digitizedPlan: {
                  ...state.permit.monitoringMethodologyPlans?.digitizedPlan,
                  installationDescription: {
                    ...installationDescription,

                    connections: connections?.some((item) => item.connectionNo === paramMap.get('connectionIndex'))
                      ? connections?.map((item, index) =>
                          item.connectionNo === paramMap.get('connectionIndex')
                            ? { ...this.form.value, connectionNo: paramMap.get('connectionIndex') }
                            : { ...item, connectionNo: '' + index },
                        )
                      : connections && connections?.length
                        ? [
                            ...connections.map((item, index) => {
                              return { ...item, connectionNo: '' + index };
                            }),
                            {
                              ...this.form.value,
                              connectionNo: (connections?.length ?? 0) + '',
                            },
                          ]
                        : [
                            {
                              ...this.form.value,
                              connectionNo: (connections?.length ?? 0) + '',
                            },
                          ],
                  },
                },
              },
              true,
              'mmpInstallationDescription',
            )
            .pipe(this.pendingRequest.trackRequest());
        }),
      )
      .subscribe(() => {
        this.router.navigate(['../'], { relativeTo: this.route });
      });
  }
}
