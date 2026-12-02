import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { SourceStreamCategoryNamePipe } from '@permit-application/shared/pipes/source-stream-category-name.pipe';
import { TaskStatusPipe } from '@permit-application/shared/pipes/task-status.pipe';
import { SummarySectionNonLinearComponent } from '@permit-application/shared/summary-section-non-linear/summary-section-non-linear.component';
import { resolvePermitSectionStatus } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';

import { ButtonDirective, LinkDirective } from 'govuk-components';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { PermitCalculationCategoryTierAnalysisMethodListTemplateComponent } from '../../shared/analysis-method-list/analysis-method-list-template.component';
import { areCategoryTierPrerequisitesMet, categoryTierStatuses } from '../calculation-status';
import { PermitCalculationActivityDataSummaryOverviewComponent } from './activity-data';
import { PermitCalculationCategorySummaryOverviewComponent } from './category';
import { PermitCalculationCategoryTierSubtaskSummaryTemplateComponent } from './summary/summary-template.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  showSections: boolean;
  displayConfirmBtn: boolean;
  index: number;
  data: CalculationOfCO2MonitoringApproach;
  originalData: CalculationOfCO2MonitoringApproach;
}

@Component({
  selector: 'app-permit-calculation-category-tier',
  imports: [
    AsyncPipe,
    ButtonDirective,
    MonitoringApproachDescriptionPipe,
    LinkDirective,
    PageHeadingComponent,
    PermitCalculationCategoryTierAnalysisMethodListTemplateComponent,
    PermitCalculationCategoryTierSubtaskSummaryTemplateComponent,
    PermitCalculationActivityDataSummaryOverviewComponent,
    PermitCalculationCategorySummaryOverviewComponent,
    PermitTaskComponent,
    RouterLink,
    SourceStreamCategoryNamePipe,
    SummarySectionNonLinearComponent,
    TaskStatusPipe,
  ],
  templateUrl: './category-tier.component.html',
  styles: `
    app-page-heading button {
      float: right;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationCategoryTierComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly state = toSignal(this.store.pipe());
  private readonly pendingRequest = inject(PendingRequestService);

  private readonly notification: boolean = this.router.currentNavigation()?.extras?.state?.notification;
  private readonly index = toSignal(this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index')))));
  private readonly data = toSignal(
    this.store
      .getTask('monitoringApproaches')
      .pipe(map((approach) => approach.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)),
  );
  private readonly originalData = toSignal(
    this.store
      .getOriginalTask('monitoringApproaches')
      .pipe(map((approach) => approach?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)),
  );

  readonly vm: Signal<ViewModel> = computed(() => {
    const state = this.state();
    const index = this.index();
    const subsectionsStatus = resolvePermitSectionStatus(state, 'CALCULATION_CO2_Category_Tier', index) ?? false;
    const subSectionsCompleted = !categoryTierStatuses.find(
      (tier) => resolvePermitSectionStatus(state, tier, index) !== 'complete',
    );

    return {
      showSections:
        areCategoryTierPrerequisitesMet(state) ||
        !!(state.permit.monitoringApproaches?.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
          ?.sourceStreamCategoryAppliedTiers?.[index],
      isEditable: state.isEditable,
      notification: this.notification,
      index,
      data: this.data(),
      originalData: this.originalData(),
      displayConfirmBtn: subsectionsStatus === 'in progress' && subSectionsCompleted,
    };
  });

  onSubmit() {
    const statuses = this.data()?.sourceStreamCategoryAppliedTiers.map((_, i) =>
      i === this.index() ? true : (this.state().permitSectionsCompleted?.CALCULATION_CO2_Category_Tier?.[i] ?? false),
    );

    this.store
      .postTask('CALCULATION_CO2_Category_Tier', null, statuses)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
