import { LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import {
  CalculationOfCO2MonitoringApproach,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

@Component({
  selector: 'app-permit-approach-description-summary-template',
  imports: [
    HtmlDiffDirective,
    LinkDirective,
    LowerCasePipe,
    RouterLink,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  template: `
    <dl govuk-summary-list [hasBorders]="false" [class.summary-list--edge-border]="hasBottomBorder()">
      <div govukSummaryListRow>
        <dt govukSummaryListRowKey>{{ fieldText() }}</dt>
        <dd class="pre-wrap" govukSummaryListRowValue htmlDiff [current]="data()" [previous]="originalData()"></dd>
        @if (isEditable()) {
          <dd govukSummaryListRowActions>
            <a govukLink [routerLink]="['./description']" [hidden-text]="fieldText() | lowercase">Change</a>
          </dd>
        }
      </div>
    </dl>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApproachDescriptionSummaryTemplateComponent {
  readonly data = input<CalculationOfCO2MonitoringApproach['approachDescription']>();
  readonly originalData = input<CalculationOfCO2MonitoringApproach['approachDescription']>();
  readonly isEditable = input<boolean>();
  readonly hasBottomBorder = input(true);
  readonly groupKey = input<PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group']>();

  readonly fieldText = computed(() => {
    switch (this.groupKey()) {
      case 'CALCULATION_CO2':
        return 'Calculation approach used to determine the annual CO2 emissions';
      case 'MEASUREMENT_CO2':
        return 'Describe the measurement used to determine the annual C02 emissions';
    }
  });
}
