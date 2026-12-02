import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EmissionSourcePipe } from '@permit-application/shared/pipes/emission-source.pipe';
import { FindSourceStreamPipe } from '@permit-application/shared/pipes/find-source-stream.pipe';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { TierSourceStreamNamePipe } from '@permit-application/shared/pipes/tier-source-stream-name.pipe';
import { TransferInstallationSummaryTemplateComponent } from '@shared/components/transfer-installation-summary-template/transfer-installation-summary-template.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { CalculationSourceStreamCategory } from 'pmrv-api';

// eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
@Component({
  selector: 'app-permit-calculation-category-summary-overview',
  imports: [
    AsyncPipe,
    DecimalPipe,
    EmissionSourcePipe,
    FindSourceStreamPipe,
    HtmlDiffDirective,
    LinkDirective,
    RouterLink,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    TaskPipe,
    TierSourceStreamNamePipe,
    TransferInstallationSummaryTemplateComponent,
  ],
  templateUrl: './category-summary-overview.component.html',
  styles: `
    .noMarginBottom {
      margin-bottom: 0 !important;
    }
  `,
})
export class PermitCalculationCategorySummaryOverviewComponent {
  readonly data = input<CalculationSourceStreamCategory>();
  readonly originalData = input<CalculationSourceStreamCategory>();
  readonly isEditable = input<boolean>();
  readonly cssClass = input<string>();

  mergeTables(
    currentTable: CalculationSourceStreamCategory['emissionSources'],
    originalTable: CalculationSourceStreamCategory['emissionSources'],
  ) {
    return mergeDiffArray(currentTable, originalTable);
  }
}
