import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { GovukTableColumn, LinkDirective } from 'govuk-components';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

@Component({
  selector: 'app-permit-calculation-source-stream-categories-table',
  imports: [AsyncPipe, HtmlDiffDirective, LinkDirective, RouterLink, SharedModule, SharedPermitModule],
  templateUrl: './source-stream-categories-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationSourceStreamCategoriesTableComponent {
  readonly isEditable = input<boolean>();
  readonly data = input<CalculationOfCO2MonitoringApproach['sourceStreamCategoryAppliedTiers']>();
  readonly originalData = input<CalculationOfCO2MonitoringApproach['sourceStreamCategoryAppliedTiers']>();

  readonly columns: GovukTableColumn<any>[] = [
    { field: 'category', header: 'Source stream categories', widthClass: 'govuk-!-width-one-third' },
    { field: 'emissions', header: 'Emissions', widthClass: 'govuk-!-width-one-third' },
    { field: 'activityData', header: 'Activity data', widthClass: 'govuk-!-width-one-third' },
    { field: 'netCalorificValue', header: 'Net calorific value', widthClass: 'govuk-!-width-one-third' },
    { field: 'emissionFactor', header: 'Emission factor', widthClass: 'govuk-!-width-one-third' },
    { field: 'oxidationFactor', header: 'Oxidation factor', widthClass: 'govuk-!-width-one-third' },
    { field: 'carbonContent', header: 'Carbon content', widthClass: 'govuk-!-width-one-third' },
    { field: 'conversionFactor', header: 'Conversion factor', widthClass: 'govuk-!-width-one-third' },
    { field: 'biomassFraction', header: 'Biomass fraction', widthClass: 'govuk-!-width-one-third' },
    { field: 'status', header: '', widthClass: 'govuk-!-width-one-third' },
  ];

  readonly combinedData = computed(() => {
    const data = this.data();
    const originalData = this.originalData();

    return mergeDiffArray(data, originalData);
  });

  readonly sumOfAnnualEmitted = computed(() => {
    return this.data().reduce(
      (total, tier) => total + (Number(tier?.sourceStreamCategory?.annualEmittedCO2Tonnes) || 0),
      0,
    );
  });

  readonly originalSumOfAnnualEmitted = computed(() => {
    return this.originalData().reduce(
      (total, tier) => total + (Number(tier?.sourceStreamCategory?.annualEmittedCO2Tonnes) || 0),
      0,
    );
  });
}
