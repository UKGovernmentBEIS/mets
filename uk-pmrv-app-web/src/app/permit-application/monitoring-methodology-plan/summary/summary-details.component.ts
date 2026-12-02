import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { MonitoringMethodologyPlans } from 'pmrv-api';

@Component({
  selector: 'app-monitoring-methodology-summary-details',
  imports: [RouterLink, SharedModule, AsyncPipe],
  templateUrl: './summary-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringMethodologyPlanSummaryDetailsComponent {
  @Input() hasBottomBorder = true;
  readonly monitoringMethodologyPlans = input<MonitoringMethodologyPlans>();
  readonly originalMonitoringMethodologyPlans = input<MonitoringMethodologyPlans>();
  readonly isEditable = input<boolean>();

  readonly files$ = this.store.pipe(
    map((state) => {
      return state.permit.monitoringMethodologyPlans?.plans ?? [];
    }),
  );
  readonly originalFiles$ = this.store.pipe(
    map((state) => {
      return (state as any).originalPermitContainer.permit.monitoringMethodologyPlans?.plans ?? [];
    }),
  );

  isDigitizedMMP =
    (this.store.getState().isRequestTask &&
      this.store.getState()?.features?.['digitized-mmp'] &&
      this.store.getState()?.permit?.monitoringMethodologyPlans?.exist) ||
    (!this.store.getState().isRequestTask &&
      this.store.getState()?.permit?.monitoringMethodologyPlans?.exist &&
      this.store.getState()?.permit?.monitoringMethodologyPlans?.digitizedPlan);

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}
}
