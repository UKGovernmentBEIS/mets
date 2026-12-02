import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitCalculationCategoryTierSubtaskSummaryTemplateComponent } from '@permit-application/approaches/calculation/category-tier';
import { PermitCalculationCategoryTierAnalysisMethodListTemplateComponent } from '@permit-application/approaches/shared';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { EmissionPointCategoryNamePipe } from '@permit-application/shared/pipes/emission-point-category-name.pipe';
import { resolvePermitSectionStatus } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';

import { ButtonDirective } from 'govuk-components';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

import { PermitMeasurementTierAppliedStandardSummaryTemplateComponent } from '../applied-standard';
import { PermitMeasurementCategorySummaryOverviewComponent } from '../category';
import { PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent } from '../emissions/summary-template/summary-template.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  displayConfirmBtn: boolean;
  index: number;
  data: MeasurementOfCO2MonitoringApproach;
  originalData: MeasurementOfCO2MonitoringApproach;
}

@Component({
  selector: 'app-permit-measurement-category-tier-summary',
  imports: [
    AsyncPipe,
    ButtonDirective,
    EmissionPointCategoryNamePipe,
    MonitoringApproachDescriptionPipe,
    PageHeadingComponent,
    PermitCalculationCategoryTierSubtaskSummaryTemplateComponent,
    PermitCalculationCategoryTierAnalysisMethodListTemplateComponent,
    PermitMeasurementCategorySummaryOverviewComponent,
    PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent,
    PermitMeasurementTierAppliedStandardSummaryTemplateComponent,
    PermitTaskComponent,
    RouterLink,
  ],
  templateUrl: './summary.component.html',
  styles: `
    app-page-heading button {
      float: right;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementCategoryTierSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pendingRequest = inject(PendingRequestService);

  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras?.state?.notification;
  private readonly index = toSignal(this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index')))));
  private readonly data = toSignal(
    this.store
      .getTask('monitoringApproaches')
      .pipe(map((approach) => approach.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)),
  );
  private readonly originalData = toSignal(
    this.store
      .getOriginalTask('monitoringApproaches')
      .pipe(map((approach) => approach?.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)),
  );

  readonly vm: Signal<ViewModel> = computed(() => {
    const state = this.state();
    const subsectionsStatus = resolvePermitSectionStatus(state, 'MEASUREMENT_CO2_Category_Tier', this.index());

    return {
      notification: this.notification,
      isEditable: state.isEditable,
      index: this.index(),
      data: this.data(),
      originalData: this.originalData(),
      displayConfirmBtn: subsectionsStatus === 'in progress',
    };
  });

  onSubmit() {
    const statuses = this.data()?.emissionPointCategoryAppliedTiers.map((_, i) =>
      i === this.index() ? true : (this.state().permitSectionsCompleted?.MEASUREMENT_CO2_Category_Tier?.[i] ?? false),
    );

    this.store
      .postTask('MEASUREMENT_CO2_Category_Tier', null, statuses)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../../../'], { relativeTo: this.route }));
  }
}
