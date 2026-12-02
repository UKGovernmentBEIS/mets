import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EmissionSourcePipe } from '@permit-application/shared/pipes/emission-source.pipe';
import { FindEmissionPointPipe } from '@permit-application/shared/pipes/find-emission-point.pipe';
import { SourceStreamPipe } from '@permit-application/shared/pipes/source-stream.pipe';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { TransferInstallationSummaryTemplateComponent } from '@shared/components/transfer-installation-summary-template/transfer-installation-summary-template.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SourceStreamDescriptionPipe } from '@shared/pipes/source-streams-description.pipe';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { MeasurementOfCO2EmissionPointCategory } from 'pmrv-api';

// eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
@Component({
  selector: 'app-permit-measurement-category-summary-overview',
  imports: [
    AsyncPipe,
    DecimalPipe,
    EmissionSourcePipe,
    FindEmissionPointPipe,
    HtmlDiffDirective,
    LinkDirective,
    RouterLink,
    SourceStreamDescriptionPipe,
    SourceStreamPipe,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    TaskPipe,
    TransferInstallationSummaryTemplateComponent,
  ],
  templateUrl: './category-summary-overview.component.html',
})
export class PermitMeasurementCategorySummaryOverviewComponent {
  readonly data = input<MeasurementOfCO2EmissionPointCategory>();
  readonly originalData = input<MeasurementOfCO2EmissionPointCategory>();
  readonly cssClass = input<string>();
  readonly isEditable = input<boolean>();

  mergeSourceStreams(
    currentTable: MeasurementOfCO2EmissionPointCategory['sourceStreams'],
    originalTable: MeasurementOfCO2EmissionPointCategory['sourceStreams'],
  ) {
    return mergeDiffArray(currentTable, originalTable);
  }

  mergeEmissionSources(
    currentTable: MeasurementOfCO2EmissionPointCategory['emissionSources'],
    originalTable: MeasurementOfCO2EmissionPointCategory['emissionSources'],
  ) {
    return mergeDiffArray(currentTable, originalTable);
  }
}
