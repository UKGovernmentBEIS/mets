import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, OnInit, signal } from '@angular/core';
import { Params, RouterLink } from '@angular/router';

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

import { AdditionalDocuments } from 'pmrv-api';

@Component({
  selector: 'app-documents-summary-template',
  imports: [
    LinkDirective,
    HtmlDiffDirective,
    RouterLink,
    SummaryDownloadFilesComponent,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    NgTemplateOutlet,
  ],
  templateUrl: './documents-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdditionalDocumentsSummaryTemplateComponent implements OnInit {
  readonly isEditable = input(false);
  readonly hasBottomBorder = input(true);
  readonly cssClass = input<string>();
  readonly data = input<AdditionalDocuments>();
  readonly originalData = input<AdditionalDocuments>();
  readonly files = input<Array<{ downloadUrl: string; fileName: string }>>();
  readonly originalFiles = input<Array<{ downloadUrl: string; fileName: string }>>();
  readonly changeQueryParams = input<Params>({});
  readonly changeLinkParentPath = input('..');
  readonly isPermitTask = input(false);

  readonly hasAttachments = signal(false);
  readonly newOriginalData = computed(() =>
    this.originalData()?.exist !== undefined ? this.originalData() : this.data(),
  );

  ngOnInit(): void {
    this.hasAttachments.set((this.files()?.concat(this.originalFiles()) || []).length > 0);
  }
}
