import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, map } from 'rxjs';

import { MeasurementDeviceOrMethodPipe } from '@permit-application/shared/pipes/measurement-devices-or-methods.pipe';
import { MeasurementDeviceOrMethodNamePipe } from '@permit-application/shared/pipes/measurement-devices-or-methods-name.pipe';
import { MeteringUncertaintyNamePipe } from '@permit-application/shared/pipes/metering-uncertainty-name.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SummaryDownloadFilesComponent } from '@shared/components/summary-download-files/summary-download-files.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { AppliedTierPipe } from '@shared/pipes/applied-tier.pipe';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import {
  CalculationActivityData,
  CalculationOfCO2MonitoringApproach,
  CalculationSourceStreamCategoryAppliedTier,
  MeasurementDeviceOrMethod,
} from 'pmrv-api';

@Component({
  selector: 'app-permit-calculation-activity-data-summary-overview',
  imports: [
    AppliedTierPipe,
    AsyncPipe,
    HtmlDiffDirective,
    LinkDirective,
    MeasurementDeviceOrMethodNamePipe,
    MeasurementDeviceOrMethodPipe,
    MeteringUncertaintyNamePipe,
    NgFor,
    NgIf,
    RouterLink,
    SummaryDownloadFilesComponent,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './summary-overview.component.html',
  styleUrl: './summary-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationActivityDataSummaryOverviewComponent {
  readonly data = input<CalculationActivityData>();
  readonly originalData = input<CalculationActivityData>();
  readonly activityDataSectionHasBottomBorder = input<boolean>();
  readonly justificationSectionHasBottomBorder = input<boolean>();
  readonly validMeasurementDevicesOrMethodsError = input<string>();
  readonly isEditable = input(false);

  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  readonly task$ = this.store.findTask<CalculationSourceStreamCategoryAppliedTier[]>(
    'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
  );
  readonly originalTask$ = this.store
    .getOriginalTask('monitoringApproaches')
    .pipe(
      map(
        (approaches) =>
          (approaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)?.sourceStreamCategoryAppliedTiers,
      ),
    );

  readonly files$ = combineLatest([this.index$, this.task$]).pipe(
    map(([index, tiers]) => [...(tiers?.[index]?.activityData?.noHighestRequiredTierJustification?.files ?? [])]),
  );

  readonly originalFiles$ = combineLatest([this.index$, this.originalTask$]).pipe(
    map(([index, tiers]) => [...(tiers?.[index]?.activityData?.noHighestRequiredTierJustification?.files ?? [])]),
  );
  readonly measurementDevices$ = this.store.findTask<MeasurementDeviceOrMethod[]>('measurementDevicesOrMethods');
  readonly originalMeasurementDevices$ = this.store.getOriginalTask('measurementDevicesOrMethods');

  readonly combinedMeasurementDevicesOrMethods = computed(() => {
    const data = this.data()?.measurementDevicesOrMethods || [];
    const originalData = this.originalData()?.measurementDevicesOrMethods || [];

    return mergeDiffArray(data, originalData);
  });

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  changeClick(wizardStep?: string): void {
    this.router.navigate(['../' + wizardStep], { relativeTo: this.route, state: { changing: true } });
  }
}
