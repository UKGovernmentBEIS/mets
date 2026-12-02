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
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { monitoringApproachTypeOptions } from '@shared/components/approaches/approaches-options';
import { DiffItem } from '@shared/html-diff/diff-item.type';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import {
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  PermitMonitoringApproachSection,
} from 'pmrv-api';

interface ViewModel {
  notification: boolean;
  combinedMonitoringApproaches: DiffItem<string>[];
  isEditable: boolean;
  hideSubmit: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}

const monitoringApproachDescriptionPipe = new MonitoringApproachDescriptionPipe();

const describeMonitoringApproaches = (
  monitoringApproaches: Partial<Record<PermitMonitoringApproachSection['type'], unknown>>,
): string[] =>
  monitoringApproachTypeOptions
    .filter((option) => Object.keys(monitoringApproaches ?? {}).includes(option))
    .map((option) => monitoringApproachDescriptionPipe.transform(option));
@Component({
  selector: 'app-permit-approaches-summary',
  imports: [DecisionContainerComponent, RouterLink, SharedModule, SharedPermitModule],
  templateUrl: './approaches-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApproachesSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly state = toSignal(this.store.pipe());
  private readonly monitoringApproaches = toSignal(this.store.getTask('monitoringApproaches'));
  private readonly originalMonitoringApproaches = toSignal(this.store.getOriginalTask('monitoringApproaches'));
  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;

  vm: Signal<ViewModel> = computed(() => {
    const monitoringApproaches = this.monitoringApproaches();
    const state = this.state();
    const isEditable = this.isEditable();
    const hideSubmit =
      isEditable &&
      (state.permitSectionsCompleted['DEFINE_MONITORING_APPROACHES']?.[0] ||
        state.permitSectionsCompleted['DEFINE_MONITORING_APPROACHES'] === undefined);
    const isReviewTask =
      reviewRequestTaskTypes.includes(state.requestTaskType) ||
      (reviewRequestActionTypes.includes(state.requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const groupKey = this.groupKey();
    const notification = this.notification;

    const combinedMonitoringApproaches = mergeDiffArray(
      describeMonitoringApproaches(monitoringApproaches),
      describeMonitoringApproaches(this.originalMonitoringApproaches()),
    );
    return {
      notification,
      combinedMonitoringApproaches,
      isEditable,
      hideSubmit,
      isReviewTask,
      groupKey,
    };
  });

  onSubmit() {
    const { next } = getPermitWizardStep('define-monitoring-approaches', 'summary');

    this.store
      .postTask('DEFINE_MONITORING_APPROACHES', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
