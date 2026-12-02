import { ChangeDetectionStrategy, Component, input } from '@angular/core';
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

import { AppliedStandard } from 'pmrv-api';

@Component({
  selector: 'app-permit-measurement-tier-applied-standard-summary-template',
  imports: [
    HtmlDiffDirective,
    LinkDirective,
    RouterLink,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementTierAppliedStandardSummaryTemplateComponent {
  readonly data = input<AppliedStandard>();
  readonly originalData = input<AppliedStandard>();
  readonly cssClass = input<string>();
  readonly isEditable = input<boolean>();
}
