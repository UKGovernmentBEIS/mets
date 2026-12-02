import { ChangeDetectionStrategy, Component, computed, Input, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { GovukTableColumn } from 'govuk-components';

import { ConfidentialityStatement } from 'pmrv-api';

@Component({
  selector: 'app-permit-confidentiality-statement-summary-template',
  imports: [SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './confidentiality-statement-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitConfidentialityStatementSummaryTemplateComponent {
  @Input() isEditable = false;
  @Input() cssClass: string;
  @Input() hasBottomBorder = true;
  readonly data = input<ConfidentialityStatement>();
  readonly originalData = input<ConfidentialityStatement>();

  sourcesColumns: GovukTableColumn<any>[] = [
    { field: 'section', header: 'Section', widthClass: 'govuk-!-width-one-third' },
    { field: 'explanation', header: 'Explanation', widthClass: 'govuk-!-width-one-third' },
    { field: 'change', header: '', widthClass: 'govuk-input--width-20', isNumeric: true },
  ];
  readonly combinedSections = computed(() => {
    const sections = this.data()?.confidentialSections ?? [];
    const originalSections = this.originalData()?.confidentialSections ?? [];
    return mergeDiffArray(sections, originalSections);
  });
}
