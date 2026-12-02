import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  contentChildren,
  input,
  model,
  TemplateRef,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { LinkDirective } from '../../directives';
import { SummaryListRowActionsDirective } from '../directives';
import { SummaryListColumnDirective } from '../directives/summary-list-column.directive';
import { SummaryListRowDirective } from '../directives/summary-list-row.directive';
import { SummaryListRowKeyDirective } from '../directives/summary-list-row-key.directive';
import { SummaryListRowValueDirective } from '../directives/summary-list-row-value.directive';
import { SummaryItem } from './summary-list.interface';

@Component({
  selector: 'dl[govuk-summary-list]',
  imports: [
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    NgTemplateOutlet,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    LinkDirective,
    RouterLink,
  ],
  templateUrl: './summary-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.govuk-summary-list]': 'govukSummaryList',
    '[class.govuk-!-margin-bottom-9]': 'hasBottomMarginClass',
    '[class.govuk-summary-list--no-border]': 'govukSummaryListNoBorderClass',
  },
})
export class SummaryListComponent {
  readonly details = input<SummaryItem[]>();
  readonly hasBorders = model(true);
  readonly hasBottomMargin = input(true);

  readonly rows = contentChildren(SummaryListRowDirective);
  readonly columns = contentChildren(SummaryListColumnDirective);
  readonly keyTemplate = contentChild<TemplateRef<any>>('keyTemplate');
  readonly valueTemplate = contentChild<TemplateRef<any>>('valueTemplate');

  readonly govukSummaryList = true;

  get hasBottomMarginClass(): boolean {
    return this.hasBottomMargin();
  }

  get govukSummaryListNoBorderClass(): boolean {
    return !this.hasBorders();
  }

  toLowercase(text: string) {
    return text.toLowerCase();
  }
}
