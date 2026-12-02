import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffById } from '@shared/html-diff/merge-diff-array';
import { PipesModule } from '@shared/pipes/pipes.module';

import { GovukComponentsModule, GovukTableColumn } from 'govuk-components';

import { MeasurementDeviceOrMethod } from 'pmrv-api';

import { SharedPermitModule } from '../shared-permit.module';

@Component({
  selector: 'app-measurement-devices-table',
  imports: [CommonModule, GovukComponentsModule, HtmlDiffDirective, PipesModule, SharedPermitModule, RouterLink],
  templateUrl: './measurement-devices-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeasurementDevicesTableComponent {
  readonly data = input.required<MeasurementDeviceOrMethod[]>();
  readonly originalData = input<MeasurementDeviceOrMethod[]>();
  readonly isEditable = input.required<boolean>();
  readonly noBottomBorder = input.required<boolean>();
  readonly changeLinkParentPath = input('./');

  readonly combinedData = computed(() => mergeDiffById(this.data(), this.originalData(), (item) => item.id));

  columns: GovukTableColumn[] = [
    { field: 'reference', header: 'Reference' },
    { field: 'type', header: 'Type' },
    { field: 'measurementRange', header: 'Measurement range' },
    { field: 'meteringRangeUnits', header: 'Metering range units' },
    { field: 'specifiedUncertaintyPercentage', header: 'Specified uncertainty' },
    { field: 'location', header: 'Location' },
    { field: 'actions', header: 'Actions', hiddenHeader: true, widthClass: 'app-column-width-5-per' },
  ];
}
