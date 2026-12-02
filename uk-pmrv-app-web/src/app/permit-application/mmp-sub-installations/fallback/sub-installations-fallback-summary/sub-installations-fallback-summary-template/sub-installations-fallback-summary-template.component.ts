import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, map, Observable } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { SharedModule } from '@shared/shared.module';

import { AnnualLevel, FuelInputDataSourceFA, SubInstallation } from 'pmrv-api';

interface ViewModel {
  supportingFiles: string[];
  annualSupportingFiles: string[];
  directlyAttributableEmissionsSupportingFiles: string[];
  fuelInputAndRelevantEmissionFactorSupportingFiles: string[];
  measurableHeatProducedSupportingFiles: string[];
  measurableHeatImportedSupportingFiles: string[];
  measurableHeatExportedSupportingFiles: string[];
  originalSupportingFiles: string[];
  originalAnnualSupportingFiles: string[];
  originalDirectlyAttributableEmissionsSupportingFiles: string[];
  originalFuelInputAndRelevantEmissionFactorSupportingFiles: string[];
  originalMeasurableHeatProducedSupportingFiles: string[];
  originalMeasurableHeatImportedSupportingFiles: string[];
  originalMeasurableHeatExportedSupportingFiles: string[];
  originalSubInstallation: SubInstallation;
  subInstallation: SubInstallation;
  subInstallationNo: number;
  combinedMeasurableHeatFlowList: any[];
  combinedAnnualFuelDataSources: any[];
  combinedFuelInputAndRelevantEmissionFactorDataSources: any[];
  combinedMeasurableHeatProducedDataSources: any[];
  combinedMeasurableHeatImportedDataSources: any[];
  combinedMeasurableHeatExportedDataSources: any[];
  combinedMeasurableHeatImportedActivities: any[];
}

@Component({
  selector: 'app-sub-installations-fallback-summary-template',
  imports: [SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './sub-installations-fallback-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubInstallationsFallbackSummaryTemplateComponent {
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
        originalSupportingFiles: originalPermitContainerSubInstallation?.supportingFiles ?? [],
        originalAnnualSupportingFiles: originalPermitContainerSubInstallation?.annualLevel?.supportingFiles ?? [],
        originalDirectlyAttributableEmissionsSupportingFiles:
          originalPermitContainerSubInstallation?.directlyAttributableEmissions?.supportingFiles ?? [],
        originalFuelInputAndRelevantEmissionFactorSupportingFiles:
          originalPermitContainerSubInstallation?.fuelInputAndRelevantEmissionFactor?.supportingFiles ?? [],
        originalMeasurableHeatProducedSupportingFiles:
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatProduced?.supportingFiles ?? [],
        originalMeasurableHeatImportedSupportingFiles:
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatImported?.supportingFiles ?? [],
        originalMeasurableHeatExportedSupportingFiles:
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatImported?.supportingFiles ?? [],

        subInstallation: subInstallation,
        supportingFiles: subInstallation?.supportingFiles ?? [],
        annualSupportingFiles: subInstallation?.annualLevel?.supportingFiles ?? [],
        directlyAttributableEmissionsSupportingFiles:
          subInstallation?.directlyAttributableEmissions?.supportingFiles ?? [],
        fuelInputAndRelevantEmissionFactorSupportingFiles:
          subInstallation?.fuelInputAndRelevantEmissionFactor?.supportingFiles ?? [],
        measurableHeatProducedSupportingFiles:
          subInstallation?.measurableHeat?.measurableHeatProduced?.supportingFiles ?? [],
        measurableHeatImportedSupportingFiles:
          subInstallation?.measurableHeat?.measurableHeatImported?.supportingFiles ?? [],
        measurableHeatExportedSupportingFiles:
          subInstallation?.measurableHeat?.measurableHeatExported?.supportingFiles ?? [],
        combinedMeasurableHeatFlowList: mergeDiffArray(
          (subInstallation?.annualLevel as any)?.['measurableHeatFlowList'],
          originalPermitContainerSubInstallation?.annualLevel?.['measurableHeatFlowList'],
        ),
        combinedAnnualFuelDataSources: mergeDiffArray(
          (subInstallation?.annualLevel as any)?.['fuelDataSources'],
          originalPermitContainerSubInstallation?.annualLevel?.['fuelDataSources'],
        ),
        combinedFuelInputAndRelevantEmissionFactorDataSources: mergeDiffArray(
          this.subInstallationDataSources(subInstallation),
          this.subInstallationDataSources(originalPermitContainerSubInstallation),
        ),
        combinedMeasurableHeatProducedDataSources: mergeDiffArray(
          subInstallation?.measurableHeat?.measurableHeatProduced?.['dataSources'],
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatProduced?.['dataSources'],
        ),
        combinedMeasurableHeatImportedDataSources: mergeDiffArray(
          subInstallation?.measurableHeat?.measurableHeatImported?.['dataSources'],
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatImported?.['dataSources'],
        ),
        combinedMeasurableHeatExportedDataSources: mergeDiffArray(
          subInstallation?.measurableHeat?.measurableHeatExported?.['dataSources'],
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatExported?.['dataSources'],
        ),
        combinedMeasurableHeatImportedActivities: mergeDiffArray(
          subInstallation?.measurableHeat?.measurableHeatImported?.measurableHeatImportedActivities,
          originalPermitContainerSubInstallation?.measurableHeat?.measurableHeatImported
            ?.measurableHeatImportedActivities,
        ),
      };
    }),
  );

  subInstallationNo$ = this.route.paramMap.pipe(map((paramMap) => paramMap.get('subInstallationNo')));

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  subInstallationDataSources(subInstallation: SubInstallation): FuelInputDataSourceFA[] {
    return (subInstallation?.fuelInputAndRelevantEmissionFactor?.['dataSources'] as FuelInputDataSourceFA[]) || [];
  }

  routerLinkAnnual = (spType: AnnualLevel['annualLevelType']): string => {
    let result = '';
    switch (spType) {
      case 'ACTIVITY_FUEL':
        result = '../annual-activity-levels-fuel';
        break;
      case 'ACTIVITY_HEAT':
        result = '../annual-activity-levels-heat';
        break;
      case 'ACTIVITY_PROCESS':
        result = '../annual-activity-levels-process';
        break;
    }
    return result;
  };
}
