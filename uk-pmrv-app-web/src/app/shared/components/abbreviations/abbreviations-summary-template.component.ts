import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';

import {
  GovukTableColumn,
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
  TableComponent,
} from 'govuk-components';

import { Abbreviations } from 'pmrv-api';

@Component({
  selector: 'app-abbreviations-summary-template',
  imports: [
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    LinkDirective,
    RouterLink,
    TableComponent,
    HtmlDiffDirective,
    NgTemplateOutlet,
  ],
  templateUrl: './abbreviations-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AbbreviationsSummaryTemplateComponent {
  readonly data = input.required<Abbreviations>();
  readonly originalData = input<Abbreviations>();
  readonly isEditable = input(false);
  readonly cssClass = input<string>();
  readonly changeUrlQueryParams = input<Params>({});
  readonly showAsTable = input(false);

  readonly columns: GovukTableColumn[] = [
    { field: 'abbreviation', header: 'Abbreviation', widthClass: 'govuk-!-width-one-third' },
    { field: 'definition', header: 'Definition', widthClass: 'govuk-!-width-two-thirds' },
    { field: 'actions', header: 'Actions', hiddenHeader: true, widthClass: 'app-column-width-5-per' },
  ];

  readonly combinedAbbreviationDefinitions = computed(() => {
    const originalArray = this.originalData()?.abbreviationDefinitions;
    const currentArray = this.data().abbreviationDefinitions;

    return mergeDiffArray(currentArray, originalArray);
  });
}
