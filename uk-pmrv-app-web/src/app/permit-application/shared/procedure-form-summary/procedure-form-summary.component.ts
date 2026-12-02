import { Component, input } from '@angular/core';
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

import { ProcedureForm } from 'pmrv-api';

// eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
@Component({
  selector: 'app-permit-procedure-form-summary',
  imports: [
    HtmlDiffDirective,
    LinkDirective,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    RouterLink,
  ],
  templateUrl: './procedure-form-summary.component.html',
  styles: `
    .noMarginBottom {
      margin-bottom: 0px !important;
    }
  `,
})
export class PermitProcedureFormSummaryComponent {
  readonly isEditable = input<boolean>();
  readonly details = input<ProcedureForm>();
  readonly originalDetails = input<ProcedureForm>();
  readonly cssClass = input<string>();
  readonly hasBottomBorder = input(true);
  readonly changeLink = input('./');
}
