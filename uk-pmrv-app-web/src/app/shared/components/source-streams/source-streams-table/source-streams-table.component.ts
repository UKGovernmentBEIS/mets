import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffById } from '@shared/html-diff/merge-diff-array';
import { PipesModule } from '@shared/pipes/pipes.module';

import { GovukComponentsModule, GovukTableColumn } from 'govuk-components';

import { SourceStream } from 'pmrv-api';

@Component({
  selector: 'app-source-streams-table',
  imports: [CommonModule, GovukComponentsModule, HtmlDiffDirective, PipesModule, RouterLink],
  templateUrl: './source-streams-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceStreamsTableComponent {
  data = input.required<SourceStream[]>();
  originalData = input<SourceStream[]>();
  isEditable = input.required<boolean>();
  changeLinkParentPath = input('./');

  readonly combinedData = computed(() => mergeDiffById(this.data(), this.originalData(), (item) => item.id));

  columns: GovukTableColumn[] = [
    { field: 'reference', header: 'Reference', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'description', header: 'Description', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'type', header: 'Type', widthClass: 'govuk-!-width-one-third' },
    { field: 'actions', header: 'Actions', hiddenHeader: true, widthClass: 'app-column-width-5-per' },
  ];
}
