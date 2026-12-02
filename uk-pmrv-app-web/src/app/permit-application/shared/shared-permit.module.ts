import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { IsDataFlowActivitiesPipe } from '@permit-application/management-procedures/management-procedures-form-summary/is-data-flow-activities.pipe';
import { IsRiskAssessmentPipe } from '@permit-application/management-procedures/management-procedures-form-summary/is-risk-assessment.pipe';
import { ManagementProceduresSummaryTemplateComponent } from '@permit-application/management-procedures/management-procedures-form-summary/management-procedures-summary-template.component';
import { MonitoringRolesSummaryTemplateComponent } from '@permit-application/management-procedures/monitoring-roles/monitoring-roles-summary/monitoring-roles-summary-template.component';
import { MeasurementDevicesTypePipe } from '@permit-application/shared/pipes/measurement-devices-type.pipe';
import { SharedModule } from '@shared/shared.module';

import { ApproachTaskPipe } from '../approaches/approach-task.pipe';
import { InherentSummaryTemplateComponent } from '../approaches/inherent-co2/summary/inherent-summary-template.component';
import { SummaryTemplateComponent as N2ODescriptionSummaryTemplateComponent } from '../approaches/n2o/description/summary/summary-template.component';
import { SummaryTemplateComponent as N2OGasSummaryTemplateComponent } from '../approaches/n2o/gas/summary/summary-template.component';
import { SummaryTemplateComponent as PfcDescriptionSummaryTemplateComponent } from '../approaches/pfc/description/summary/summary-template.component';
import { SummaryDetailsComponent as Tier2EmissionFactorSummaryDetailsComponent } from '../approaches/pfc/emission-factor/summary/summary-details.component';
import { SummaryTemplateComponent as PfcTypesSummaryTemplateComponent } from '../approaches/pfc/types/summary/summary-template.component';
import { PermitInstallationDetailsEmissionsSummaryTemplateComponent } from '../installation-details/estimated-emissions/estimated-emissions-summary/emissions-summary-template.component';
import { PermitInstallationDetailsDescriptionSummaryTemplateComponent } from '../installation-details/installation-description/installation-description-summary/description-summary-template.component';
import { PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent } from '../installation-details/other-permits/other-permits-summary/permits-summary-template.component';
import { PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent } from '../installation-details/regulated-activities/regulated-activities-summary/regulated-activities-summary-template.component';
import { EnvironmentalSystemSummaryTemplateComponent } from '../management-procedures/environmental-system/environmental-system-summary/environmental-system-summary-template.component';
import { ApproachReturnLinkComponent } from './approach-return-link/approach-return-link.component';
import { AppliedStandardFormComponent } from './approaches/applied-standard-form.component';
import { AppliedStandardFormSummaryComponent } from './approaches/applied-standard-form-summary.component';
import { ReviewGroupDecisionComponent } from './decision/review-group-decision.component';
import { AnswersComponent } from './emissions/answers/answers.component';
import { EmissionsComponent } from './emissions/emissions.component';
import { JustificationComponent } from './emissions/justification/justification.component';
import { MeasuredEmissionsOverviewComponent } from './emissions/overview/measured-emissions-overview.component';
import { SummaryComponent } from './emissions/summary/summary.component';
import { ListReturnLinkComponent } from './list-return-link/list-return-link.component';
import { PermitTaskComponent } from './permit-task/permit-task.component';
import { PermitTaskReviewComponent } from './permit-task-review/permit-task-review.component';
import { AnnualQuantityDeterminationMethodPipe } from './pipes/annual-quantity-determination-method.pipe';
import { CalculationAromaticsRelevantCWTFunctionsPipe } from './pipes/calculation-aromatics-relevant-cwt-functions.pipe';
import { CalculationRefineryProductsRelevantCWTFunctionsPipe } from './pipes/calculation-refinery-products-relevant-cwt-functions.pipe';
import { CarbonLeakagePipe } from './pipes/carbon-leakage.pipe';
import { EmissionPointPipe } from './pipes/emission-point.pipe';
import { EmissionPointCategoryNamePipe } from './pipes/emission-point-category-name.pipe';
import { EmissionSourcePipe } from './pipes/emission-source.pipe';
import { EthyleneOxideCFPipe } from './pipes/ethylene-oxide-cf.pipe';
import { FindEmissionPointPipe } from './pipes/find-emission-point.pipe';
import { FindSourceStreamPipe } from './pipes/find-source-stream.pipe';
import { FuelBurnCalculationTypePipe } from './pipes/fuel-burn-calculation-type.pipe';
import { InstallationCategoryTypePipe } from './pipes/installation-category-type.pipe';
import { MeasurableHeatLabelPipe } from './pipes/measurable-heat-label.pipe';
import { MeasurementDevicesLabelPipe } from './pipes/measurement-devices-label.pipe';
import { MeasurementDeviceOrMethodPipe } from './pipes/measurement-devices-or-methods.pipe';
import { MeasurementDeviceOrMethodNamePipe } from './pipes/measurement-devices-or-methods-name.pipe';
import { MeteringUncertaintyNamePipe } from './pipes/metering-uncertainty-name.pipe';
import { NotFollowingHierarchicalOrderReasonPipe } from './pipes/not-following-hierarchical-order-reason.pipe';
import { PermitRequestTypePipe } from './pipes/permit-request-type.pipe';
import { ProductBenchmark44DataSourcePipe } from './pipes/product-benchmark-44-data-source.pipe';
import { ProductBenchmark45DataSourcePipe } from './pipes/product-benchmark-45-data-source.pipe';
import { ProductBenchmark46DataSourcePipe } from './pipes/product-benchmark-46-data-source.pipe';
import { ProductBenchmark72DataSourcePipe } from './pipes/product-benchmark-72-data-source.pipe';
import { RegulatedActivityPipe } from './pipes/regulated-activity.pipe';
import { RelevantElectricityConsumptionDataSourcePipe } from './pipes/relevant-electricity-consumption-data-source.pipe';
import { ReviewGroupPipe } from './pipes/review-group.pipe';
import { ReviewGroupStatusWrapperPipe } from './pipes/review-group-status-wrapper.pipe';
import { SamplingFrequencyPipe } from './pipes/sampling-frequency.pipe';
import { SourceStreamPipe } from './pipes/source-stream.pipe';
import { SourceStreamCategoryNamePipe } from './pipes/source-stream-category-name.pipe';
import { SpecialProductsBasisDescriptionPipe } from './pipes/special-products-basis-description.pipe';
import { TaskPipe } from './pipes/task.pipe';
import { TaskProcedureFormPipe } from './pipes/task-procedure-form.pipe';
import { TaskProcedureOptionalFormPipe } from './pipes/task-procedure-optional-form.pipe';
import { TaskStatusPipe } from './pipes/task-status.pipe';
import { TierEmissionPointNamePipe } from './pipes/tier-emission-point-name.pipe';
import { TierSourceStreamNamePipe } from './pipes/tier-source-stream-name.pipe';
import { WasteGasActivityPipe } from './pipes/waste-gas-activity.pipe';
import { PermitProcedureFormComponent } from './procedure-form/procedure-form.component';
import { PermitProcedureFormSummaryComponent } from './procedure-form-summary/procedure-form-summary.component';
import { ReviewDeterminationSummaryDetailsComponent } from './review-determination-summary-details/summary-details.component';
import { ReviewSectionsComponent } from './review-sections/review-sections.component';
import { SectionsComponent } from './sections/sections.component';
import { PermitSiteEmissionsComponent } from './site-emissions/site-emissions.component';
import { TransferredCo2PipelineSummaryTemplateComponent } from './transferred-co2-pipeline-summary-template/transferred-co2-pipeline-summary-template.component';

const declarations = [
  RegulatedActivityPipe,
  AppliedStandardFormComponent,
  AppliedStandardFormSummaryComponent,
  ListReturnLinkComponent,
  ApproachReturnLinkComponent,
  PermitTaskReviewComponent,
  TaskProcedureFormPipe,
  TaskProcedureOptionalFormPipe,
  PermitProcedureFormComponent,
  EmissionPointPipe,
  TierEmissionPointNamePipe,
  AnswersComponent,
  MeasuredEmissionsOverviewComponent,
  SummaryComponent,
  TransferredCo2PipelineSummaryTemplateComponent,
  JustificationComponent,
  EmissionsComponent,
  PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent,
  PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent,
  InstallationCategoryTypePipe,
  PermitInstallationDetailsDescriptionSummaryTemplateComponent,
  PermitInstallationDetailsEmissionsSummaryTemplateComponent,
  InherentSummaryTemplateComponent,
  IsDataFlowActivitiesPipe,
  IsRiskAssessmentPipe,
  ManagementProceduresSummaryTemplateComponent,
  MonitoringRolesSummaryTemplateComponent,
  EnvironmentalSystemSummaryTemplateComponent,
  ReviewGroupPipe,
  N2ODescriptionSummaryTemplateComponent,
  N2OGasSummaryTemplateComponent,
  PfcDescriptionSummaryTemplateComponent,
  PfcTypesSummaryTemplateComponent,
  Tier2EmissionFactorSummaryDetailsComponent,
  SectionsComponent,
  PermitRequestTypePipe,
  ReviewDeterminationSummaryDetailsComponent,
  ReviewSectionsComponent,
  ReviewGroupStatusWrapperPipe,
  ReviewGroupDecisionComponent,
  AnnualQuantityDeterminationMethodPipe,
  NotFollowingHierarchicalOrderReasonPipe,
  MeasurableHeatLabelPipe,
  WasteGasActivityPipe,
  FuelBurnCalculationTypePipe,
  CarbonLeakagePipe,
  ProductBenchmark44DataSourcePipe,
  ProductBenchmark45DataSourcePipe,
  ProductBenchmark46DataSourcePipe,
  ProductBenchmark72DataSourcePipe,
  RelevantElectricityConsumptionDataSourcePipe,
  SpecialProductsBasisDescriptionPipe,
  CalculationAromaticsRelevantCWTFunctionsPipe,
  CalculationRefineryProductsRelevantCWTFunctionsPipe,
  EthyleneOxideCFPipe,
];

@NgModule({
  imports: [
    ApproachTaskPipe,
    EmissionSourcePipe,
    EmissionPointCategoryNamePipe,
    FindEmissionPointPipe,
    FindSourceStreamPipe,
    MeasurementDevicesLabelPipe,
    MeasurementDeviceOrMethodNamePipe,
    MeasurementDeviceOrMethodPipe,
    MeasurementDevicesTypePipe,
    MeteringUncertaintyNamePipe,
    PermitProcedureFormSummaryComponent,
    PermitTaskComponent,
    PermitSiteEmissionsComponent,
    RouterModule,
    SamplingFrequencyPipe,
    SharedModule,
    SourceStreamCategoryNamePipe,
    SourceStreamPipe,
    TaskPipe,
    TaskStatusPipe,
    TierSourceStreamNamePipe,
  ],
  declarations: declarations,
  providers: [
    ApproachTaskPipe,
    FindEmissionPointPipe,
    FindSourceStreamPipe,
    MeasurementDevicesTypePipe,
    ReviewGroupStatusWrapperPipe,
    TaskStatusPipe,
  ],
  exports: [
    ...declarations,
    ApproachTaskPipe,
    EmissionSourcePipe,
    EmissionPointCategoryNamePipe,
    FindEmissionPointPipe,
    FindSourceStreamPipe,
    MeasurementDevicesLabelPipe,
    MeasurementDeviceOrMethodNamePipe,
    MeasurementDeviceOrMethodPipe,
    MeasurementDevicesTypePipe,
    MeteringUncertaintyNamePipe,
    PermitProcedureFormSummaryComponent,
    PermitTaskComponent,
    PermitSiteEmissionsComponent,
    SamplingFrequencyPipe,
    SourceStreamCategoryNamePipe,
    SourceStreamPipe,
    TaskPipe,
    TaskStatusPipe,
    TierSourceStreamNamePipe,
  ],
})
export class SharedPermitModule {}
