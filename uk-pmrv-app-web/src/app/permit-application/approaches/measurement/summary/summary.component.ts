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
import { PermitProcedureFormSummaryComponent } from '@permit-application/shared/procedure-form-summary/procedure-form-summary.component';
import { PermitSiteEmissionsComponent } from '@permit-application/shared/site-emissions/site-emissions.component';
import { SummarySectionNonLinearComponent } from '@permit-application/shared/summary-section-non-linear/summary-section-non-linear.component';
import {
  resolvePermitSectionStatus,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { ButtonDirective } from 'govuk-components';

import {
  MeasurementOfCO2MonitoringApproach,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

import { PermitMeasurementEmissionPointCategoriesTableComponent } from '../category-tier';
import { areCategoryTierPrerequisitesMet } from '../measurement-status';
import { OptionalSummaryTemplateComponent } from '../optional';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  displayConfirmBtn: boolean;
  data: MeasurementOfCO2MonitoringApproach;
  originalData: MeasurementOfCO2MonitoringApproach;
  categoryAppliedTiersStatus: TaskItemStatus;
  categoryAppliedTiersStatuses: Array<TaskItemStatus>;
  wastePermitEnabled: boolean;
}

@Component({
  selector: 'app-permit-measurement-approach-summary',
  imports: [
    AsyncPipe,
    ButtonDirective,
    DecisionContainerComponent,
    PageHeadingComponent,
    PermitApproachDescriptionSummaryTemplateComponent,
    PermitMeasurementEmissionPointCategoriesTableComponent,
    OptionalSummaryTemplateComponent,
    PermitProcedureFormSummaryComponent,
    PermitSiteEmissionsComponent,
    PermitTaskComponent,
    RouterLink,
    SummarySectionNonLinearComponent,
    TaskStatusPipe,
  ],
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementApproachSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly state = toSignal(this.store.pipe());
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly notification: boolean = this.router.currentNavigation()?.extras?.state?.notification;
  private readonly stateFeatures = toSignal(this.store.pipe(map((state) => state.features)));
  private readonly data = toSignal(
    this.store
      .getTask('monitoringApproaches')
      .pipe(map((approach) => approach?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)),
  );
  private readonly originalData = toSignal(
    this.store
      .getOriginalTask('monitoringApproaches')
      .pipe(map((approach) => approach?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)),
  );

  readonly vm: Signal<ViewModel> = computed(() => {
    const state = this.state();
    const { isEditable, permitSectionsCompleted, requestActionType } = state;
    const isReviewTask =
      reviewRequestTaskTypes.includes(state.requestTaskType) ||
      (reviewRequestActionTypes.includes(requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const data = this.data();
    const originalData = this.originalData();
    const isSubtaskCompleted =
      permitSectionsCompleted['MEASUREMENT_CO2']?.[0] || permitSectionsCompleted['MEASUREMENT_CO2'] === undefined;
    const wastePermitEnabled = this.stateFeatures()?.wastePermitEnabled;
    const categoryTierStatuses =
      data?.emissionPointCategoryAppliedTiers?.map((_, i) => {
        return resolvePermitSectionStatus(state, 'MEASUREMENT_CO2_Category_Tier', i);
      }) ?? [];
    const categoryTierStatus: TaskItemStatus =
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
      notification: this.notification,
      isReviewTask,
      categoryAppliedTiersStatus: categoryTierStatus,
      categoryAppliedTiersStatuses: categoryTierStatuses,
      displayConfirmBtn: isEditable && !isSubtaskCompleted && this.store.isWizardCompleted('MEASUREMENT_CO2'),
      groupKey: this.groupKey(),
      data,
      originalData,
      wastePermitEnabled,
    };
  });

  onSubmit() {
    this.store
      .postTask('MEASUREMENT_CO2', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route }));
  }
}
