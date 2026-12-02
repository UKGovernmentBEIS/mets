import { ChangeDetectionStrategy, Component, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import { MonitoringMethodologyPlans, PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { DestroySubject } from '../../../core/services/destroy-subject.service';
import { MonitoringMethodologyPlanSummaryDetailsComponent } from '../summary/summary-details.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isSubtaskCompleted: boolean;
  isReviewTask: boolean;
  monitoringMethodologyPlans: MonitoringMethodologyPlans;
  originalMonitoringMethodologyPlans: MonitoringMethodologyPlans;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}
@Component({
  selector: 'app-permit-mmp-answers',
  imports: [
    MonitoringMethodologyPlanSummaryDetailsComponent,
    SharedModule,
    SharedPermitModule,
    DecisionContainerComponent,
  ],
  templateUrl: './answers.component.html',
  providers: [DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpAnswersComponent {
  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  vm: Signal<ViewModel> = computed(() => {
    const {
      isEditable,
      requestTaskType,
      requestActionType,
      permitSectionsCompleted,
      originalPermitContainer,
      permit: { monitoringMethodologyPlans } = {},
    } = this.state();
    const isSubtaskCompleted = permitSectionsCompleted['MONITORING_METHODOLOGY_PLAN']?.[0];
    return {
      notification: this.notification,
      isEditable,
      isSubtaskCompleted,
      monitoringMethodologyPlans: monitoringMethodologyPlans,
      originalMonitoringMethodologyPlans: originalPermitContainer?.permit?.monitoringMethodologyPlans,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.groupKey(),
    };
  });
  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
    readonly pendingRequest: PendingRequestService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly authStore: AuthStore,
  ) {}

  confirm(): void {
    this.route.data
      .pipe(
        first(),
        switchMap(() => this.store.postStatus('MONITORING_METHODOLOGY_PLAN', true)),
      )
      .subscribe(() => this.router.navigate(['../../'], { relativeTo: this.route }));
  }
}
