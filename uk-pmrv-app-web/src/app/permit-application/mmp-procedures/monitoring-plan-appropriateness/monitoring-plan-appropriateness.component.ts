import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { SharedModule } from '@shared/shared.module';

import { MmpProcedureFormComponent } from '../mmp-procedure-form/mmp-procedure-form.component';
import { MonitoringPlanAppropriatenessFormProvider } from './monitoring-plan-appropriateness-form.provider';

@Component({
  selector: 'app-monitoring-plan-appropriateness',
  imports: [SharedModule, SharedPermitModule, MmpProcedureFormComponent],
  templateUrl: './monitoring-plan-appropriateness.component.html',
  providers: [MonitoringPlanAppropriatenessFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringPlanAppropriatenessComponent implements PendingRequest {
  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly pendingRequest: PendingRequestService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  onContinue(): void {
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
                procedures: {
                  ...state.permit.monitoringMethodologyPlans?.digitizedPlan?.procedures,
                  ['MONITORING_PLAN_APPROPRIATENESS']: this.form.value,
                },
              },
            },
            !!this.changing,
            'mmpProcedures',
          ),
        ),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() =>
        this.router.navigate(['../data-flow-activities'], { relativeTo: this.route, state: { notification: true } }),
      );
  }
}
