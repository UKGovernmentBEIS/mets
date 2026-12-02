import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { combineLatest, map, Observable } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { DiffItem } from '@shared/html-diff/diff-item.type';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import {
  ElectricityFlowsDataSource,
  EnergyFlows,
  FuelInputDataSource,
  MeasurableHeatFlowsDataSource,
  WasteGasFlowsDataSource,
} from 'pmrv-api';

interface ViewModel {
  fuelInputFlowsSupportingFiles: string[];
  measurableHeatFlowsSupportingFiles: string[];
  wasteGasFlowsSupportingFiles: string[];
  electricityFlowsSupportingFiles: string[];
  originalFuelInputFlowsSupportingFiles: string[];
  originalMeasurableHeatFlowsSupportingFiles: string[];
  originalWasteGasFlowsSupportingFiles: string[];
  originalElectricityFlowsSupportingFiles: string[];
  energyFlows: EnergyFlows;
  originalEnergyFlows: EnergyFlows;
  combinedFuelInputDataSources: DiffItem<FuelInputDataSource>[];
  combinedMeasurableHeatFlowsDataSources: DiffItem<MeasurableHeatFlowsDataSource>[];
  combinedWasteGasFlowsDataSources: DiffItem<WasteGasFlowsDataSource>[];
  combinedElectricityFlows: DiffItem<ElectricityFlowsDataSource>[];
}

@Component({
  selector: 'app-mmp-energy-flows-summary-template',
  imports: [SharedModule, SharedPermitModule, RouterModule],
  templateUrl: './mmp-energy-flows-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MmpEnergyFlowsSummaryTemplateComponent {
  @Input() isPreview: boolean;
  @Input() hasBottomBorder = true;

  readonly vm$: Observable<ViewModel> = combineLatest([this.store, this.route.paramMap]).pipe(
    map(([state]) => {
      const originalPermitContainerEnergyFlows: EnergyFlows =
        (state as PermitVariationState)?.originalPermitContainer?.permit?.monitoringMethodologyPlans?.digitizedPlan
          ?.energyFlows ?? null;

      const energyFlows = state.permit.monitoringMethodologyPlans?.digitizedPlan?.energyFlows ?? null;

      return {
        energyFlows,
        originalEnergyFlows: originalPermitContainerEnergyFlows,
        originalFuelInputFlowsSupportingFiles:
          originalPermitContainerEnergyFlows?.fuelInputFlows?.supportingFiles ?? [],
        originalMeasurableHeatFlowsSupportingFiles:
          originalPermitContainerEnergyFlows?.measurableHeatFlows?.supportingFiles ?? [],
        originalWasteGasFlowsSupportingFiles: originalPermitContainerEnergyFlows?.wasteGasFlows?.supportingFiles ?? [],
        originalElectricityFlowsSupportingFiles:
          originalPermitContainerEnergyFlows?.electricityFlows?.supportingFiles ?? [],
        fuelInputFlowsSupportingFiles: energyFlows?.fuelInputFlows?.supportingFiles ?? [],
        measurableHeatFlowsSupportingFiles: energyFlows?.measurableHeatFlows?.supportingFiles ?? [],
        wasteGasFlowsSupportingFiles: energyFlows?.wasteGasFlows?.supportingFiles ?? [],
        electricityFlowsSupportingFiles: energyFlows?.electricityFlows?.supportingFiles ?? [],
        combinedFuelInputDataSources: mergeDiffArray(
          energyFlows?.fuelInputFlows?.['fuelInputDataSources'],
          originalPermitContainerEnergyFlows?.fuelInputFlows?.['fuelInputDataSources'],
        ),
        combinedMeasurableHeatFlowsDataSources: mergeDiffArray(
          energyFlows?.measurableHeatFlows?.['measurableHeatFlowsDataSources'],
          originalPermitContainerEnergyFlows?.measurableHeatFlows?.['measurableHeatFlowsDataSources'],
        ),
        combinedWasteGasFlowsDataSources: mergeDiffArray(
          energyFlows?.wasteGasFlows?.['wasteGasFlowsDataSources'],
          originalPermitContainerEnergyFlows?.wasteGasFlows?.['wasteGasFlowsDataSources'],
        ),
        combinedElectricityFlows: mergeDiffArray(
          energyFlows?.electricityFlows?.['electricityFlowsDataSources'],
          originalPermitContainerEnergyFlows?.electricityFlows?.['electricityFlowsDataSources'],
        ),
      };
    }),
  );

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}
}
