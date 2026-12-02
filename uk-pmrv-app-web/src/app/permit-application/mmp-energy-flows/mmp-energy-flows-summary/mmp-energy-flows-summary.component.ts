import { ChangeDetectionStrategy, Component, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils/permit';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { SharedModule } from '@shared/shared.module';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import { MmpEnergyFlowsSummaryTemplateComponent } from './mmp-energy-flows-summary-template/mmp-energy-flows-summary-template.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isSubtaskCompleted: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}
@Component({
  selector: 'app-mmp-energy-flows-summary',
  imports: [
    DecisionContainerComponent,
    MmpEnergyFlowsSummaryTemplateComponent,
    SharedModule,
    SharedPermitModule,
    RouterModule,
  ],
  templateUrl: './mmp-energy-flows-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MmpEnergyFlowsSummaryComponent implements PendingRequest {
  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  vm: Signal<ViewModel> = computed(() => {
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const isSubtaskCompleted = permitSectionsCompleted['MMP_ENERGY_FLOWS']?.[0];

    return {
      notification: this.notification,
      isEditable,
      isSubtaskCompleted,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.getMmpFallbackGroupKey(reviewRequestActionTypes.includes(requestActionType)),
    };
  });

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly router: Router,
    readonly pendingRequest: PendingRequestService,
    readonly route: ActivatedRoute,
    private readonly authStore: AuthStore,
  ) {}

  confirm(): void {
    combineLatest([this.store, this.route.data])
      .pipe(
        first(),
        switchMap(([state, data]) => {
          const digitizedPlan = state.permit?.monitoringMethodologyPlans?.digitizedPlan;
          const energyFlows = digitizedPlan && digitizedPlan?.energyFlows;
          const energyFlowsCount = Object.keys(energyFlows)?.length;
          return this.store.postStatus('MMP_ENERGY_FLOWS', energyFlowsCount === 4 ? true : false, data.permitTask);
        }),
      )
      .subscribe(() =>
        this.router.navigate(['../../'], {
          relativeTo: this.route,
        }),
      );
  }

  getMmpFallbackGroupKey(isAction: boolean) {
    return !isAction
      ? this.groupKey()
      : this.state()?.reviewGroupDecisions[this.groupKey()]
        ? this.groupKey()
        : this.state()?.reviewGroupDecisions['MONITORING_METHODOLOGY_PLAN']
          ? 'MONITORING_METHODOLOGY_PLAN'
          : null;
  }
}
