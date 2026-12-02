import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SummaryDownloadFilesComponent } from '@shared/components/summary-download-files/summary-download-files.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { UncertaintyAnalysis } from 'pmrv-api';

@Component({
  selector: 'app-uncertainty-analysis-summary-details',
  imports: [
    HtmlDiffDirective,
    LinkDirective,
    RouterLink,
    SummaryDownloadFilesComponent,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './summary-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryDetailsComponent {
  readonly isEditable = input.required<boolean>();
  readonly data = input<UncertaintyAnalysis>();
  readonly files = input<Array<{ downloadUrl: string; fileName: string }>>();
  readonly originalData = input<UncertaintyAnalysis>();
  readonly originalFiles = input<Array<{ downloadUrl: string; fileName: string }>>();
  readonly hasBottomBorder = input(true);

  readonly hasAttachments = computed(() => {
    return (this.files()?.concat(this.originalFiles()) || []).length > 0;
  });
}
