import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import {
  getPermitWizardStep,
  permitTypeMap,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import {
  PermitIssuanceApplicationReviewRequestTaskPayload,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  RequestTaskDTO,
} from 'pmrv-api';

interface ViewModel {
  notification: boolean;
  requestTaskType: RequestTaskDTO['type'];
  permitType: PermitIssuanceApplicationReviewRequestTaskPayload['permitType'];
  originalPermitType: PermitIssuanceApplicationReviewRequestTaskPayload['permitType'];
  isEditable: boolean;
  hideSubmit: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}

@Component({
  selector: 'app-permit-type-summary',
  imports: [DecisionContainerComponent, SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './permit-type-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitTypeSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authStore = inject(AuthStore);

  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  readonly permitTypeMap = permitTypeMap;

  vm: Signal<ViewModel> = computed(() => {
    const state = this.state();
    const { permitType, requestTaskType, requestActionType, permitSectionsCompleted } = state;
    const isEditable = this.isEditable();
    const hideSubmit =
      isEditable &&
      (permitSectionsCompleted['PERMIT_TYPE']?.[0] || permitSectionsCompleted['PERMIT_TYPE'] === undefined);
    const isReviewTask =
      reviewRequestTaskTypes.includes(state.requestTaskType) ||
      (reviewRequestActionTypes.includes(requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const notification = this.notification;

    return {
      requestTaskType,
      permitType,
      originalPermitType: (state as PermitVariationState).originalPermitContainer?.permitType,
      isEditable,
      hideSubmit,
      isReviewTask,
      notification,
      groupKey: this.groupKey(),
    };
  });

  onSubmit() {
    const { next } = getPermitWizardStep('permit-type', 'summary');

    this.store
      .postTask('PERMIT_TYPE', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
