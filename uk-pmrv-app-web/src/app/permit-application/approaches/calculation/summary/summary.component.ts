import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { PermitApproachDescriptionSummaryTemplateComponent } from '@permit-application/approaches/shared';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { TaskStatusPipe } from '@permit-application/shared/pipes/task-status.pipe';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitSiteEmissionsComponent } from '@permit-application/shared/site-emissions/site-emissions.component';
import { SummarySectionNonLinearComponent } from '@permit-application/shared/summary-section-non-linear/summary-section-non-linear.component';
import {
  getPermitWizardStep,
  resolvePermitSectionStatus,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { SharedModule } from '@shared/shared.module';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { ButtonDirective } from 'govuk-components';

import {
  CalculationOfCO2MonitoringApproach,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

import { areCategoryTierPrerequisitesMet } from '../calculation-status';
import { PermitCalculationSourceStreamCategoriesTableComponent } from '../category-tier';
import { PermitCalculationSummaryDetailsComponent } from '../sampling-analysis';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  displayConfirmBtn: boolean;
  calculation: CalculationOfCO2MonitoringApproach;
  originalCalculation: CalculationOfCO2MonitoringApproach;
  sourceStreamCategoryAppliedTiers: CalculationOfCO2MonitoringApproach['sourceStreamCategoryAppliedTiers'];
  sourceStreamCategoriesStatus: TaskItemStatus;
}

@Component({
  selector: 'app-permit-calculation-approach-summary',
  imports: [
    AsyncPipe,
    ButtonDirective,
    DecisionContainerComponent,
    PermitApproachDescriptionSummaryTemplateComponent,
    PermitCalculationSourceStreamCategoriesTableComponent,
    PermitCalculationSummaryDetailsComponent,
    PermitSiteEmissionsComponent,
    PermitTaskComponent,
    PageHeadingComponent,
    RouterLink,
    SharedModule,
    SharedPermitModule,
    SummarySectionNonLinearComponent,
    TaskStatusPipe,
  ],
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationApproachSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly state = toSignal(this.store.pipe());
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;

  readonly vm: Signal<ViewModel> = computed(() => {
    const isEditable = this.isEditable();
    const state = this.state();
    const {
      requestActionType,
      permit: { monitoringApproaches },
      originalPermitContainer: { permit: { monitoringApproaches: originalMonitoringApproaches } = {} } = {},
      permitSectionsCompleted,
    } = state;
    const calculation = monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach;
    const originalCalculation = originalMonitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach;
    const isReviewTask =
      reviewRequestTaskTypes.includes(state.requestTaskType) ||
      (reviewRequestActionTypes.includes(requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const groupKey = this.groupKey();
    const notification = this.notification;
    const isSubtaskCompleted =
      permitSectionsCompleted['CALCULATION_CO2']?.[0] || permitSectionsCompleted['CALCULATION_CO2'] === undefined;
    const categoryTierStatuses =
      calculation?.sourceStreamCategoryAppliedTiers?.map((_, i) =>
        resolvePermitSectionStatus(state, 'CALCULATION_CO2_Category_Tier', i),
      ) ?? [];

    const sourceStreamCategoriesStatus: TaskItemStatus =
      !areCategoryTierPrerequisitesMet(state) && categoryTierStatuses.length === 0
        ? 'cannot start yet'
        : categoryTierStatuses.length === 0
          ? 'not started'
          : categoryTierStatuses.includes('needs review')
            ? 'needs review'
            : categoryTierStatuses.find((status) => status !== 'complete')
              ? 'in progress'
              : 'complete';

    return {
      isEditable,
      isReviewTask,
      groupKey,
      notification,
      displayConfirmBtn: isEditable && !isSubtaskCompleted && this.store.isWizardCompleted('CALCULATION_CO2'),
      sourceStreamCategoriesStatus,
      sourceStreamCategoryAppliedTiers: calculation?.sourceStreamCategoryAppliedTiers,
      calculation,
      originalCalculation,
    };
  });

  onSubmit(): void {
    const { next } = getPermitWizardStep('calculation');

    this.store
      .postTask('CALCULATION_CO2', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
