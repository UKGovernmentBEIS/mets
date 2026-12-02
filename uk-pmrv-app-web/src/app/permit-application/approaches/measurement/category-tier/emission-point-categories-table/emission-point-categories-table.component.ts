import { AsyncPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, Signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FindEmissionPointPipe } from '@permit-application/shared/pipes/find-emission-point.pipe';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { AppliedTierPipe } from '@shared/pipes/applied-tier.pipe';
import { CategoryTypeNamePipe } from '@shared/pipes/category-type-name.pipe';
import { NegativeNumberPipe } from '@shared/pipes/negative-number.pipe';
import { SharedModule } from '@shared/shared.module';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { GovukTableColumn, LinkDirective, TableComponent } from 'govuk-components';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

@Component({
  selector: 'app-permit-measurement-emission-point-categories-table',
  imports: [
    AppliedTierPipe,
    AsyncPipe,
    CategoryTypeNamePipe,
    DecimalPipe,
    FindEmissionPointPipe,
    HtmlDiffDirective,
    LinkDirective,
    NegativeNumberPipe,
    RouterLink,
    SharedModule,
    TableComponent,
    PercentPipe,
  ],
  templateUrl: './emission-point-categories-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementEmissionPointCategoriesTableComponent {
  readonly isEditable = input<boolean>();
  readonly data = input<MeasurementOfCO2MonitoringApproach['emissionPointCategoryAppliedTiers']>();
  readonly originalData = input<MeasurementOfCO2MonitoringApproach['emissionPointCategoryAppliedTiers']>();
  readonly wastePermitEnabled = input(false);
  readonly statuses = input<Array<TaskItemStatus>>(['cannot start yet']);

  private readonly biomassFractionColumn = {
    field: 'biomassFraction',
    header: 'Biomass fraction',
    widthClass: 'govuk-!-width-one-quarter',
  };

  readonly columns: Signal<Array<GovukTableColumn<any>>> = computed(() => {
    return [
      { field: 'category', header: 'Emission point categories', widthClass: 'govuk-!-width-one-third' },
      { field: 'emissions', header: 'Emissions', widthClass: 'govuk-!-width-one-quarter' },
      { field: 'measuredEmissions', header: 'Measured emissions', widthClass: 'govuk-!-width-one-quarter' },
      ...(this.wastePermitEnabled() ? [this.biomassFractionColumn] : []),
      { field: 'status', header: 'Status', hiddenHeader: true, widthClass: 'app-column-width-5-per' },
    ];
  });

  readonly combinedData = computed(() => {
    const data = this.data();
    const originalData = this.originalData();

    return mergeDiffArray(data, originalData);
  });

  readonly sumOfAnnualEmitted = computed(() => {
    return this.data().reduce(
      (total, tier) => total + (Number(tier?.emissionPointCategory?.annualEmittedCO2Tonnes) || 0),
      0,
    );
  });

  readonly originalSumOfAnnualEmitted = computed(() => {
    return this.originalData().reduce(
      (total, tier) => total + (Number(tier?.emissionPointCategory?.annualEmittedCO2Tonnes) || 0),
      0,
    );
  });

  // readonly sumOfAnnualEmitted = computed(() => {
  //   const combinedData = this.data()?.concat(this.originalData()) || [];

  //   return combinedData.reduce(
  //     (total, tier) => total + (Number(tier?.emissionPointCategory?.annualEmittedCO2Tonnes) || 0),
  //     0,
  //   );
  // });
}
