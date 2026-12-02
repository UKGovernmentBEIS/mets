import { ChangeDetectionStrategy, Component, input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { PermitVariationDetails } from 'pmrv-api';

import { significantChangesMonitoringMethodologyPlan } from '../about-variation';
import { nonSignificantChanges, significantChangesMonitoringPlan } from '../about-variation';

@Component({
  selector: 'app-permit-variation-about-variation-summary-details',
  imports: [
    RouterLink,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    LinkDirective,
  ],
  templateUrl: './summary-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitVariationAboutSummaryDetailsComponent implements OnInit {
  readonly hasBottomBorder = input(true);
  readonly showChangeLink = input<boolean>();
  readonly permitVariationDetails = input<PermitVariationDetails>();

  nonSignificantChangesText: Array<any> = [];
  significantChangesMonitoringPlanText: Array<any> = [];
  significantChangesMonitoringMethodologyPlanText: Array<any> = [];

  ngOnInit(): void {
    const modifications = this.permitVariationDetails()?.modifications ?? [];

    this.nonSignificantChangesText = modifications
      ?.filter((change) => Object.keys(nonSignificantChanges).includes(change.type))
      .map((change) =>
        change.type === 'OTHER_NON_SIGNFICANT' ? change.otherSummary : nonSignificantChanges[change.type],
      );

    this.significantChangesMonitoringPlanText = modifications
      ?.filter((change) => Object.keys(significantChangesMonitoringPlan).includes(change.type))
      .map((change) =>
        change.type === 'OTHER_MONITORING_PLAN' ? change.otherSummary : significantChangesMonitoringPlan[change.type],
      );

    this.significantChangesMonitoringMethodologyPlanText = modifications
      ?.filter((change) => Object.keys(significantChangesMonitoringMethodologyPlan).includes(change.type))
      .map((change) =>
        change.type === 'OTHER_MONITORING_METHODOLOGY_PLAN'
          ? change.otherSummary
          : significantChangesMonitoringMethodologyPlan[change.type],
      );
  }

  permitVariationDetailsExists() {
    return this.permitVariationDetails() !== undefined && Object.keys(this.permitVariationDetails())?.length > 0;
  }
}
