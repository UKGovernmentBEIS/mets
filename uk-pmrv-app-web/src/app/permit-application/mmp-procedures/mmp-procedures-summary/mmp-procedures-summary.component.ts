import { ChangeDetectionStrategy, Component, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { ProductBenchmarkComponent } from '@permit-application/shared/product-benchmark/product-benchmark.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils/permit';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload, Procedure } from 'pmrv-api';

import { MmpProceduresSummaryTemplateComponent } from './mmp-procedures-summary-template/mmp-procedures-summary-template.component';
interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isSubtaskCompleted: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  procedures: { [key: string]: Procedure };
  originalProcedures: { [key: string]: Procedure };
}
@Component({
  selector: 'app-mmp-procedures-summary',
  imports: [DecisionContainerComponent, SharedPermitModule, SharedModule, MmpProceduresSummaryTemplateComponent],
  templateUrl: './mmp-procedures-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MmpProceduresSummaryComponent extends ProductBenchmarkComponent implements PendingRequest {
  hideSubmit$ = combineLatest([this.store.isEditable$]).pipe(
    map(([isEditable]) => {
      return !isEditable || this.store.getState().permitSectionsCompleted?.mmpProcedures?.[0];
    }),
  );

  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  vm: Signal<ViewModel> = computed(() => {
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const isSubtaskCompleted = permitSectionsCompleted['MMP_PROCEDURES']?.[0];

    return {
      notification: this.notification,
      isEditable,
      isSubtaskCompleted,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.getMmpFallbackGroupKey(reviewRequestActionTypes.includes(requestActionType)),
      procedures: this.state().permit?.monitoringMethodologyPlans?.digitizedPlan?.procedures,
      originalProcedures: (this.state() as PermitVariationState).originalPermitContainer?.permit
        ?.monitoringMethodologyPlans?.digitizedPlan?.procedures,
    };
  });

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly router: Router,
    readonly pendingRequest: PendingRequestService,
    readonly route: ActivatedRoute,
    private readonly authStore: AuthStore,
  ) {
    super(store, router, route);
  }

  confirm(): void {
    combineLatest([this.store, this.route.data])
      .pipe(
        first(),
        switchMap(([state, data]) => {
          const digitizedPlan = state.permit?.monitoringMethodologyPlans?.digitizedPlan;
          const procedures = digitizedPlan && digitizedPlan?.procedures;
          const proceduresCount = Object.keys(procedures)?.length;
          return this.store.postStatus('MMP_PROCEDURES', proceduresCount === 4 ? true : false, data.permitTask);
        }),
      )
      .subscribe(() =>
        this.router.navigate(['../../'], {
          relativeTo: this.route,
          state: { notification: true },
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
