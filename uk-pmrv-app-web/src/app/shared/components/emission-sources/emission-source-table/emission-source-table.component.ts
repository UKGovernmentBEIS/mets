import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffById } from '@shared/html-diff/merge-diff-array';
import { PipesModule } from '@shared/pipes/pipes.module';

import { GovukComponentsModule, GovukTableColumn } from 'govuk-components';

import { EmissionSource } from 'pmrv-api';

@Component({
  selector: 'app-emission-source-table',
  imports: [CommonModule, GovukComponentsModule, HtmlDiffDirective, PipesModule, RouterLink],
  templateUrl: './emission-source-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmissionSourceTableComponent {
  data = input.required<EmissionSource[]>();
  originalData = input<EmissionSource[]>();
  isEditable = input.required<boolean>();
  changeLinkParentPath = input('./');

  readonly combinedData = computed(() => mergeDiffById(this.data(), this.originalData(), (item) => item.id));

  columns: GovukTableColumn[] = [
    { field: 'reference', header: 'Reference', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'description', header: 'Description', widthClass: 'govuk-!-width-three-quarters' },
    { field: 'actions', header: 'Actions', hiddenHeader: true, widthClass: 'app-column-width-5-per' },
  ];
}
