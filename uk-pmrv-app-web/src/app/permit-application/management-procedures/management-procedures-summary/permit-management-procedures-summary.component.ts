import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { SummarySectionNonLinearComponent } from '@permit-application/shared/summary-section-non-linear/summary-section-non-linear.component';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  displayConfirmBtn: boolean;
}

@Component({
  selector: 'app-permit-management-procedures-summary',
  imports: [DecisionContainerComponent, SharedModule, SharedPermitModule, SummarySectionNonLinearComponent],
  templateUrl: './permit-management-procedures-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitManagementProceduresSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly state = toSignal(this.store.pipe());
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;

  vm: Signal<ViewModel> = computed(() => {
    const { requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const isEditable = this.isEditable();
    const isReviewTask =
      reviewRequestTaskTypes.includes(requestTaskType) ||
      (reviewRequestActionTypes.includes(requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const groupKey = this.groupKey();
    const notification = this.notification;
    const isSubtaskCompleted =
      permitSectionsCompleted['MANAGEMENT_PROCEDURES']?.[0] ||
      permitSectionsCompleted['MANAGEMENT_PROCEDURES'] === undefined;

    return {
      isEditable,
      isReviewTask,
      groupKey,
      notification,
      displayConfirmBtn: !isSubtaskCompleted && this.store.isWizardCompleted('MANAGEMENT_PROCEDURES'),
    };
  });

  onSubmit() {
    this.store
      .postTask('MANAGEMENT_PROCEDURES', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route }));
  }
}
