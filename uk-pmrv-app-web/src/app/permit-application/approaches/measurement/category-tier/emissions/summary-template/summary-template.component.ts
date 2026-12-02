import { AsyncPipe, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MeasurementDevicesLabelPipe } from '@permit-application/shared/pipes/measurement-devices-label.pipe';
import { SamplingFrequencyPipe } from '@permit-application/shared/pipes/sampling-frequency.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SummaryDownloadFilesComponent } from '@shared/components/summary-download-files/summary-download-files.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { AppliedTierPipe } from '@shared/pipes/applied-tier.pipe';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { MeasurementOfCO2MeasuredEmissions } from 'pmrv-api';

@Component({
  selector: 'app-permit-measurement-category-tier-emissions-summary-template',
  imports: [
    AppliedTierPipe,
    AsyncPipe,
    HtmlDiffDirective,
    LinkDirective,
    MeasurementDevicesLabelPipe,
    NgIf,
    RouterLink,
    SamplingFrequencyPipe,
    SummaryDownloadFilesComponent,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent {
  readonly data = input<MeasurementOfCO2MeasuredEmissions>();
  readonly originalData = input<MeasurementOfCO2MeasuredEmissions>();
  readonly cssClass = input<string>();
  readonly isEditable = input<boolean>();

  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  mergeTables(
    currentTable: MeasurementOfCO2MeasuredEmissions['measurementDevicesOrMethods'],
    originalTable: MeasurementOfCO2MeasuredEmissions['measurementDevicesOrMethods'],
  ) {
    return mergeDiffArray(currentTable, originalTable);
  }
}
