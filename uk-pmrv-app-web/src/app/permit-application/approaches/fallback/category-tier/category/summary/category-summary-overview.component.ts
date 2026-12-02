import { Component, computed, Input, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { FallbackSourceStreamCategory } from 'pmrv-api';

// eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
@Component({
  selector: 'app-category-summary-overview',
  imports: [SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './category-summary-overview.component.html',
  styles: `
    .pre-line {
      white-space: pre-line;
    }
  `,
})
export class CategorySummaryOverviewComponent {
  @Input() cssClass: string;
  readonly sourceStreamCategory = input<FallbackSourceStreamCategory>();
  readonly originalSourceStreamCategory = input<FallbackSourceStreamCategory>();
  readonly isEditable = input<boolean>();

  readonly combinedEmissionsSources = computed(() => {
    const current = this.sourceStreamCategory();
    const original = this.originalSourceStreamCategory();

    return mergeDiffArray(current?.emissionSources, original?.emissionSources ?? []);
  });

  readonly combinedMeasurementDevices = computed(() => {
    const current = this.sourceStreamCategory();
    const original = this.originalSourceStreamCategory();

    return mergeDiffArray(current?.measurementDevicesOrMethods, original?.measurementDevicesOrMethods ?? []);
  });
}
