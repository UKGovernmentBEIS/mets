import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, map, Observable } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { FuelInputDataSourcePB, SpecialProduct, SubInstallation } from 'pmrv-api';

interface ViewModel {
  subInstallationNo: number;
  originalSubInstallation: SubInstallation;
  subInstallation: SubInstallation;
  dataSourcesKey: string;
  supportingFiles: string[];
  annualSupportingFiles: string[];
  exchangeabilitySupportingFiles: string[];
  importedMeasurableHeatFlowSupportingFiles: string[];
  directlyAttributableEmissionsSupportingFiles: string[];
  fuelInputAndRelevantEmissionFactorSupportingFiles: string[];
  importedExportedMeasurableHeatSupportingFiles: string[];
  wasteGasBalanceSupportingFiles: string[];
  specialProductSupportingFiles: string[];
  originalDataSourcesKey: string;
  originalSupportingFiles: string[];
  originalAnnualSupportingFiles: string[];
  originalExchangeabilitySupportingFiles: string[];
  originalImportedMeasurableHeatFlowSupportingFiles: string[];
  originalDirectlyAttributableEmissionsSupportingFiles: string[];
  originalFuelInputAndRelevantEmissionFactorSupportingFiles: string[];
  originalImportedExportedMeasurableHeatSupportingFiles: string[];
  originalWasteGasBalanceSupportingFiles: string[];
  originalSpecialProductSupportingFiles: string[];
  combinedQuantityDataSources: any[];
  combinedFuelAndElectricityExchangeabilityEnergyFlowDataSources: any[];
  combinedDirectlyAttributableEmissionsDataSources: any[];
  combinedFuelInputAndRelevantEmissionFactorDataSources: any[];
  combinedFuelBurnCalculationTypes: any[];
  combinedImportedExportedMeasurableHeatDataSources: any[];
  combinedWasteGasActivities: any[];
  combinedWasteGasBalanceDataSources: any[];
}

@Component({
  selector: 'app-sub-installations-summary-template',
  imports: [SharedModule, SharedPermitModule, RouterLink, AsyncPipe],
  templateUrl: './sub-installations-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubInstallationsSummaryTemplateComponent {
  @Input() isPreview: boolean;

  readonly vm$: Observable<ViewModel> = combineLatest([this.store, this.route.paramMap]).pipe(
    map(([state, paramMap]) => {
      const subInstallationNo = +paramMap.get('subInstallationNo');
      const originalPermitContainerSubInstallation =
        (
          state as any
        )?.originalPermitContainer?.permit?.monitoringMethodologyPlans?.digitizedPlan?.subInstallations?.find(
          (x) => +x.subInstallationNo === subInstallationNo,
        ) ?? null;

      const subInstallation =
        state.permit.monitoringMethodologyPlans?.digitizedPlan?.subInstallations?.find(
          (x) => +x.subInstallationNo === subInstallationNo,
        ) ?? null;

      return {
        subInstallationNo,
        originalSubInstallation: originalPermitContainerSubInstallation,
        originalDataSourcesKey:
          originalPermitContainerSubInstallation?.specialProduct?.specialProductType === 'REFINERY_PRODUCTS'
            ? 'refineryProductsDataSources'
            : 'dataSources',
        originalSupportingFiles: originalPermitContainerSubInstallation?.supportingFiles ?? [],
        originalAnnualSupportingFiles: originalPermitContainerSubInstallation?.annualLevel?.supportingFiles ?? [],
        originalExchangeabilitySupportingFiles:
          originalPermitContainerSubInstallation?.fuelAndElectricityExchangeability?.supportingFiles ?? [],
        originalImportedMeasurableHeatFlowSupportingFiles:
          originalPermitContainerSubInstallation?.importedMeasurableHeatFlow?.supportingFiles ?? [],
        originalDirectlyAttributableEmissionsSupportingFiles:
          originalPermitContainerSubInstallation?.directlyAttributableEmissions?.supportingFiles ?? [],
        originalFuelInputAndRelevantEmissionFactorSupportingFiles:
          originalPermitContainerSubInstallation?.fuelInputAndRelevantEmissionFactor?.supportingFiles ?? [],
        originalImportedExportedMeasurableHeatSupportingFiles:
          originalPermitContainerSubInstallation?.importedExportedMeasurableHeat?.supportingFiles ?? [],
        originalWasteGasBalanceSupportingFiles:
          originalPermitContainerSubInstallation?.wasteGasBalance?.supportingFiles ?? [],
        originalSpecialProductSupportingFiles:
          originalPermitContainerSubInstallation?.specialProduct?.supportingFiles ?? [],

        subInstallation,
        dataSourcesKey:
          subInstallation?.specialProduct?.specialProductType === 'REFINERY_PRODUCTS'
            ? 'refineryProductsDataSources'
            : 'dataSources',
        supportingFiles: subInstallation?.supportingFiles ?? [],
        annualSupportingFiles: subInstallation?.annualLevel?.supportingFiles ?? [],
        exchangeabilitySupportingFiles: subInstallation?.fuelAndElectricityExchangeability?.supportingFiles ?? [],
        importedMeasurableHeatFlowSupportingFiles: subInstallation?.importedMeasurableHeatFlow?.supportingFiles ?? [],
        directlyAttributableEmissionsSupportingFiles:
          subInstallation?.directlyAttributableEmissions?.supportingFiles ?? [],
        fuelInputAndRelevantEmissionFactorSupportingFiles:
          subInstallation?.fuelInputAndRelevantEmissionFactor?.supportingFiles ?? [],
        importedExportedMeasurableHeatSupportingFiles:
          subInstallation?.importedExportedMeasurableHeat?.supportingFiles ?? [],
        wasteGasBalanceSupportingFiles: subInstallation?.wasteGasBalance?.supportingFiles ?? [],
        specialProductSupportingFiles: subInstallation?.specialProduct?.supportingFiles ?? [],

        combinedQuantityDataSources: mergeDiffArray(
          (subInstallation?.annualLevel as any)?.['quantityProductDataSources'],
          originalPermitContainerSubInstallation?.annualLevel?.['quantityProductDataSources'],
        ),
        combinedFuelAndElectricityExchangeabilityEnergyFlowDataSources: mergeDiffArray(
          subInstallation?.fuelAndElectricityExchangeability?.fuelAndElectricityExchangeabilityEnergyFlowDataSources,
          originalPermitContainerSubInstallation?.fuelAndElectricityExchangeability
            ?.fuelAndElectricityExchangeabilityEnergyFlowDataSources,
        ),
        combinedDirectlyAttributableEmissionsDataSources: mergeDiffArray(
          (subInstallation?.directlyAttributableEmissions as any)?.['dataSources'],
          originalPermitContainerSubInstallation?.directlyAttributableEmissions?.['dataSources'],
        ),
        combinedFuelInputAndRelevantEmissionFactorDataSources: mergeDiffArray(
          this.subInstallationDataSources(subInstallation),
          this.subInstallationDataSources(originalPermitContainerSubInstallation),
        ),
        combinedFuelBurnCalculationTypes: mergeDiffArray(
          subInstallation?.importedExportedMeasurableHeat?.fuelBurnCalculationTypes,
          originalPermitContainerSubInstallation?.importedExportedMeasurableHeat?.fuelBurnCalculationTypes,
        ),
        combinedImportedExportedMeasurableHeatDataSources: mergeDiffArray(
          subInstallation?.importedExportedMeasurableHeat?.dataSources,
          originalPermitContainerSubInstallation?.importedExportedMeasurableHeat?.dataSources,
        ),
        combinedWasteGasActivities: mergeDiffArray(
          subInstallation?.wasteGasBalance?.wasteGasActivities,
          originalPermitContainerSubInstallation?.wasteGasBalance?.wasteGasActivities,
        ),
        combinedWasteGasBalanceDataSources: mergeDiffArray(
          subInstallation?.wasteGasBalance?.dataSources,
          originalPermitContainerSubInstallation?.wasteGasBalance?.dataSources,
        ),
      };
    }),
  );

  subInstallationDataSources(subInstallation: SubInstallation): FuelInputDataSourcePB[] {
    return (subInstallation?.fuelInputAndRelevantEmissionFactor?.['dataSources'] as FuelInputDataSourcePB[]) || [];
  }

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  routerLink = (spType: SpecialProduct['specialProductType']): string =>
    `../calculation-${spType.toLowerCase().replace(/_/g, '-')}`;
}
