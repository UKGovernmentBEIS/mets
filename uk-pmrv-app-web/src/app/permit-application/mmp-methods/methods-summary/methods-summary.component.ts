import { ChangeDetectionStrategy, Component, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils/permit';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { MethodTask, PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import {
  createPhysicalPartsListForm,
  hasTwoOrMoreSubInstallationsCompleted,
  isMethodsWizardCompleted,
  mmpMethodsStatus,
} from '../mmp-methods';
import { MethodsSummaryTemplateComponent } from './methods-summary-template/methods-summary-template.component';

interface ViewModel {
  isEditable: boolean;
  showSubmitButton: boolean;
  notification: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  originalMethodTask: MethodTask;
  methodTask: MethodTask;
}

@Component({
  selector: 'app-mmp-methods-summary',
  imports: [DecisionContainerComponent, MethodsSummaryTemplateComponent, SharedPermitModule, SharedModule],
  templateUrl: './methods-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MethodsSummaryComponent {
  routeData = toSignal(this.route.data);
  state = toSignal(this.store.asObservable());
  hasTwoOrMoreSubInstallationsCompleted = hasTwoOrMoreSubInstallationsCompleted(this.state());
  form = createPhysicalPartsListForm(this.state());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  vm: Signal<ViewModel> = computed(() => {
    const state = this.state();
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const methodTask = state.permit.monitoringMethodologyPlans?.digitizedPlan?.methodTask;
    const isFormValid = methodTask.physicalPartsAndUnitsAnswer ? this.form.valid : true;
    const isInProgressOrNeedsReview = (['in progress', 'needs review'] as Array<TaskItemStatus>).includes(
      mmpMethodsStatus(state),
    );
    const isSubtaskCompleted = permitSectionsCompleted['MMP_METHODS']?.[0] && !isInProgressOrNeedsReview;

    return {
      isEditable: isEditable,
      showSubmitButton: state.isEditable && isFormValid && !isSubtaskCompleted,
      notification: this.notification,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.getMmpFallbackGroupKey(reviewRequestActionTypes.includes(requestActionType)),
      methodTask,
      originalMethodTask: state?.originalPermitContainer?.permit?.monitoringMethodologyPlans?.digitizedPlan?.methodTask,
    };
  });

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
    readonly pendingRequest: PendingRequestService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly authStore: AuthStore,
  ) {}

  confirm() {
    const state = this.state();
    const data = this.routeData();

    this.store
      .postStatus('MMP_METHODS', isMethodsWizardCompleted(state), data.permitTask, {
        ...state.permit,
        monitoringMethodologyPlans: {
          ...state.permit.monitoringMethodologyPlans,
          digitizedPlan: {
            ...state.permit.monitoringMethodologyPlans.digitizedPlan,
            methodTask: {
              ...state.permit.monitoringMethodologyPlans.digitizedPlan.methodTask,
              physicalPartsAndUnitsAnswer: this.hasTwoOrMoreSubInstallationsCompleted
                ? state.permit.monitoringMethodologyPlans.digitizedPlan.methodTask.physicalPartsAndUnitsAnswer
                : undefined,
              assignParts: this.hasTwoOrMoreSubInstallationsCompleted
                ? state.permit.monitoringMethodologyPlans.digitizedPlan.methodTask.assignParts
                : undefined,
              connections: this.hasTwoOrMoreSubInstallationsCompleted
                ? state.permit.monitoringMethodologyPlans.digitizedPlan.methodTask.connections
                : undefined,
            },
          },
        },
      })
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
