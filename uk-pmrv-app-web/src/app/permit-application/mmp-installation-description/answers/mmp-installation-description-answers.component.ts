import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { PendingButtonDirective } from '@shared/pending-button.directive';

import { ButtonDirective } from 'govuk-components';

import {
  DigitizedMmpInstallationDescription,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

import { ConnectionListSummaryTemplateComponent } from '../summary/connection-list-summary-template/connection-list-summary-template.component';
import { MmpInstallationDescriptionSummaryTemplateComponent } from '../summary/summary-details/mmp-installation-description-summary-template.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isSubtaskCompleted: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  installationDescription: DigitizedMmpInstallationDescription;
  originalInstallationDescription: DigitizedMmpInstallationDescription;
  connections: DigitizedMmpInstallationDescription['connections'];
  originalConnections: DigitizedMmpInstallationDescription['connections'];
}
@Component({
  selector: 'app-permit-mmp-installation-description-answers',
  imports: [
    ButtonDirective,
    ConnectionListSummaryTemplateComponent,
    DecisionContainerComponent,
    MmpInstallationDescriptionSummaryTemplateComponent,
    PageHeadingComponent,
    PendingButtonDirective,
    PermitTaskComponent,
    RouterLink,
  ],
  templateUrl: './mmp-installation-description-answers.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpInstallationDescriptionAnswersComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly authStore = inject(AuthStore);
  readonly pendingRequest = inject(PendingRequestService);

  private readonly state = toSignal(this.store, { requireSync: true });

  private readonly installationDescription = computed(
    () => this.state().permit?.monitoringMethodologyPlans?.digitizedPlan?.installationDescription,
  );

  private readonly originalInstallationDescription = computed(
    () =>
      this.state().originalPermitContainer?.permit?.monitoringMethodologyPlans?.digitizedPlan?.installationDescription,
  );
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  vm: Signal<ViewModel> = computed(() => {
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const currentInstallationDescription = this.installationDescription();
    const originalInstallationDescription = this.originalInstallationDescription();

    return {
      notification: this.notification,
      isEditable,
      isSubtaskCompleted: permitSectionsCompleted?.['MMP_INSTALLATION_DESCRIPTION']?.[0] ?? false,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.getMmpFallbackGroupKey(reviewRequestActionTypes.includes(requestActionType)),
      installationDescription: currentInstallationDescription,
      originalInstallationDescription: originalInstallationDescription,
      connections: currentInstallationDescription?.connections,
      originalConnections: originalInstallationDescription?.connections,
    };
  });

  onSubmit() {
    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.postStatus('MMP_INSTALLATION_DESCRIPTION', true, data.permitTask)),
        this.pendingRequest.trackRequest(),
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
