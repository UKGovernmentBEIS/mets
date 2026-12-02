import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { TransferredCO2N2ODirectionsPipe } from '@shared/pipes/transferred-co2-n2o-directions.pipe';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { TransferCO2, TransferN2O } from 'pmrv-api';

@Component({
  selector: 'app-permit-transfer-installation-summary-template',
  imports: [
    HtmlDiffDirective,
    LinkDirective,
    NgIf,
    RouterLink,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    TransferredCO2N2ODirectionsPipe,
  ],
  templateUrl: './transfer-installation-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferInstallationSummaryTemplateComponent {
  readonly data = input<TransferN2O | TransferCO2>();
  readonly originalData = input<TransferN2O | TransferCO2>();
  readonly N2Otype = input<boolean>();
  readonly cssClass = input<string>();
  readonly hasBorders = input(false);
  readonly isEditable = input(false);
  readonly changeLinkForGuardQuestion = input('../transferred');
  readonly changeLinkForOtherFields = input<string>();
}
