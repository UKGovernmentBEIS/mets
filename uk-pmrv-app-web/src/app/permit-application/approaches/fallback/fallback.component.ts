import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { SummarySectionNonLinearComponent } from '@permit-application/shared/summary-section-non-linear/summary-section-non-linear.component';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { DiffItem } from '@shared/html-diff/diff-item.type';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { GovukTableColumn } from 'govuk-components';

import {
  FallbackMonitoringApproach,
  FallbackSourceStreamCategoryAppliedTier,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

import { statusMap } from '../../../shared/task-list/task-item/status.map';
import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';
import { FallbackDescriptionSummaryTemplateComponent } from './description/summary/summary-template.component';
import { areCategoryTierPrerequisitesMet } from './fallback-status';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  displayConfirmBtn: boolean;
  fallback: FallbackMonitoringApproach;
  originalFallback: FallbackMonitoringApproach;
  sourceStreamCategoryAppliedTiers: FallbackMonitoringApproach['sourceStreamCategoryAppliedTiers'];
  originalSourceStreamCategoryAppliedTiers: FallbackMonitoringApproach['sourceStreamCategoryAppliedTiers'];
  combinedSourceStreamCategoryAppliedTiers: DiffItem<FallbackSourceStreamCategoryAppliedTier>[];
  annualUncertaintyAnalysis: FallbackMonitoringApproach['annualUncertaintyAnalysis'];
  originalAnnualUncertaintyAnalysis: FallbackMonitoringApproach['annualUncertaintyAnalysis'];
  sumOfAnnualEmitted: number;
  originalSumOfAnnualEmitted: number;
}

@Component({
  selector: 'app-fallback',
  imports: [
    SharedModule,
    SharedPermitModule,
    SummarySectionNonLinearComponent,
    FallbackDescriptionSummaryTemplateComponent,
    DecisionContainerComponent,
    RouterLink,
  ],
  templateUrl: './fallback.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FallbackComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly state = toSignal(this.store.pipe());
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;

  columns: GovukTableColumn<any>[] = [
    { field: 'category', header: 'Source stream categories', widthClass: 'govuk-!-width-one-third' },
    { field: 'emissions', header: 'Emissions', widthClass: 'govuk-!-width-one-third' },
    { field: 'status', header: '', widthClass: 'govuk-!-width-one-third', isNumeric: true },
  ];
  sourceStreamCategoriesStatus$ = this.store.pipe(
    map((state) => (!areCategoryTierPrerequisitesMet(state) ? 'cannot start yet' : 'not started')),
  );
  statusMap = statusMap;

  readonly vm: Signal<ViewModel> = computed(() => {
    const isEditable = this.isEditable();
    const state = this.state();
    const {
      requestActionType,
      permit: { monitoringApproaches },
      originalPermitContainer: { permit: { monitoringApproaches: originalMonitoringApproaches } = {} } = {},
      permitSectionsCompleted,
    } = state;
    const fallback = monitoringApproaches?.FALLBACK as FallbackMonitoringApproach;
    const originalFallback = originalMonitoringApproaches?.FALLBACK as FallbackMonitoringApproach;
    const isReviewTask =
      reviewRequestTaskTypes.includes(state.requestTaskType) ||
      (reviewRequestActionTypes.includes(requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const groupKey = this.groupKey();
    const notification = this.notification;
    const isSubtaskCompleted =
      permitSectionsCompleted['FALLBACK']?.[0] || permitSectionsCompleted['FALLBACK'] === undefined;

    const sumOfAnnualEmitted = fallback?.sourceStreamCategoryAppliedTiers?.reduce(
      (total, tier) => total + (Number(tier?.sourceStreamCategory?.annualEmittedCO2Tonnes) || 0),
      0,
    );
    const originalSumOfAnnualEmitted = originalFallback?.sourceStreamCategoryAppliedTiers?.reduce(
      (total, tier) => total + (Number(tier?.sourceStreamCategory?.annualEmittedCO2Tonnes) || 0),
      0,
    );

    return {
      isEditable,
      isReviewTask,
      groupKey,
      notification,
      displayConfirmBtn: isEditable && !isSubtaskCompleted && this.store.isWizardCompleted('FALLBACK'),
      annualUncertaintyAnalysis: fallback?.annualUncertaintyAnalysis,
      originalAnnualUncertaintyAnalysis: originalFallback?.annualUncertaintyAnalysis,
      sourceStreamCategoryAppliedTiers: fallback?.sourceStreamCategoryAppliedTiers,
      originalSourceStreamCategoryAppliedTiers: originalFallback?.sourceStreamCategoryAppliedTiers,
      combinedSourceStreamCategoryAppliedTiers: mergeDiffArray(
        fallback?.sourceStreamCategoryAppliedTiers,
        originalFallback?.sourceStreamCategoryAppliedTiers,
      ),
      fallback,
      originalFallback,
      sumOfAnnualEmitted,
      originalSumOfAnnualEmitted,
    };
  });

  onSubmit(): void {
    this.store
      .postTask('FALLBACK', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route }));
  }
}
