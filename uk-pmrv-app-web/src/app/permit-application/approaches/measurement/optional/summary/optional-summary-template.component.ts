import { LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PermitProcedureFormSummaryComponent } from '@permit-application/shared/procedure-form-summary/procedure-form-summary.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { ProcedureOptionalForm } from 'pmrv-api';

import { TaskKey } from '../../../../shared/types/permit-task.type';

@Component({
  selector: 'app-measurement-optional-summary-template',
  imports: [
    HtmlDiffDirective,
    LinkDirective,
    LowerCasePipe,
    PermitProcedureFormSummaryComponent,
    RouterLink,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './optional-summary-template.component.html',
  styles: `
    .noMarginBottom {
      margin-bottom: 0px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OptionalSummaryTemplateComponent {
  readonly isEditable = input<boolean>();
  readonly data = input<ProcedureOptionalForm>();
  readonly originalData = input<ProcedureOptionalForm>();
  readonly hasBottomBorder = input(true);
  readonly taskKey = input<TaskKey>();
  readonly changeLink = input('./');
}
