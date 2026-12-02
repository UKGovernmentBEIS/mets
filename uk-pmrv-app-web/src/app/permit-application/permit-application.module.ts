import { NgModule } from '@angular/core';

import { EmissionPointsTableComponent } from '@shared/components/emission-points/emission-points-table/emission-points-table.component';
import { EmissionSourceTableComponent } from '@shared/components/emission-sources/emission-source-table/emission-source-table.component';
import { SourceStreamsTableComponent } from '@shared/components/source-streams/source-streams-table/source-streams-table.component';

import { SharedModule } from '../shared/shared.module';
import { AmendComponent } from './amend/amend.component';
import { AmendGuard } from './amend/amend.guard';
import { AmendSummaryComponent } from './amend/summary/amend-summary.component';
import { AmendSummaryGuard } from './amend/summary/amend-summary.guard';
import { AmendSummaryTemplateComponent } from './amend/summary/amend-summary-template.component';
import { PermitCalculationTransferredCO2DetailsGuard as CalculationCategoryTransferredCO2DetailsGuard } from './approaches/calculation/category-tier/category/transferred-co2-details/transferred-co2-details.guard';
import { PermitCalculationCategoryTierGuard as CalculationCategoryTierGuard } from './approaches/calculation/category-tier/category-tier.guard';
import { PermitCalculationCategoryTierDeleteGuard as CalculationCategoryTierDeleteGuard } from './approaches/calculation/category-tier/delete/delete.guard';
import { ApproachesHelpComponent } from './approaches/define-monitoring-approaches/approaches-help';
import { CategorySummaryGuard as FallbackCategoryTierCategorySummaryGuard } from './approaches/fallback/category-tier/category/summary/category-summary.guard';
import { CategoryTierGuard as FallbackCategoryTierGuard } from './approaches/fallback/category-tier/category-tier.guard';
import { DeleteGuard as FallbackCategoryTierDeleteGuard } from './approaches/fallback/category-tier/delete/delete.guard';
import { WizardStepGuard as InherentCO2WizardStepGuard } from './approaches/inherent-co2/guards/wizard-step.guard';
import { PermitMeasurementCategoryTierDeleteGuard as MeasurementCategoryTierDeleteGuard } from './approaches/measurement/category-tier/delete/delete.guard';
import { CategorySummaryGuard as N2oCategoryTierCategorySummaryGuard } from './approaches/n2o/category-tier/category/summary/category-summary.guard';
import { TransferredN2ODetailsGuard as N2oCategoryTierTransferredCO2DetailsGuard } from './approaches/n2o/category-tier/category/transferred-n2o-details/transferred-n2o-details.guard';
import { CategoryTierGuard as N2oCategoryTierGuard } from './approaches/n2o/category-tier/category-tier.guard';
import { DeleteGuard as N2oCategoryTierDeleteGuard } from './approaches/n2o/category-tier/delete/delete.guard';
import { ActivityDataGuard as PfcCategoryTierActivityDataGuard } from './approaches/pfc/category-tier/activity-data/activity-data.guard';
import { AnswersGuard as PfcCategoryTierActivityDataAnswersGuard } from './approaches/pfc/category-tier/activity-data/answers/answers.guard';
import { CategorySummaryGuard as PfcCategoryTierCategorySummaryGuard } from './approaches/pfc/category-tier/category/summary/category-summary.guard';
import { CategoryTierGuard as PfcCategoryTierGuard } from './approaches/pfc/category-tier/category-tier.guard';
import { DeleteGuard as PfcCategoryTierDeleteGuard } from './approaches/pfc/category-tier/delete/delete.guard';
import { AnswersGuard as PfcCategoryTierEmissionFactorAnswersGuard } from './approaches/pfc/category-tier/emission-factor/answers/answers.guard';
import { EmissionFactorGuard as PfcCategoryTierEmissionFactorGuard } from './approaches/pfc/category-tier/emission-factor/emission-factor.guard';
import { AnswersGuard as PfcEmissionFactorAnswersGuard } from './approaches/pfc/emission-factor/answers/answers.guard';
import { EmissionFactorGuard as PfcEmissionFactorGuard } from './approaches/pfc/emission-factor/emission-factor.guard';
import { PermitApproachCategoryTierWizardStepGuard as CalculationCategoryTierWizardStepGuard } from './approaches/shared/guards/wizard-step.guard';
import { AnswersGuard as TransferredCO2AndN2OPipelineAnswersGuard } from './approaches/transferred-co2/pipeline/answers/answers.guard';
import { PipelineGuard } from './approaches/transferred-co2/pipeline/pipeline.guard';
import { EmissionPointDetailsGuard } from './fuels-and-equipment/emission-points/emission-point-details/emission-point-details.guard';
import { EmissionSourceDetailsGuard } from './fuels-and-equipment/emission-sources/emission-source-details/emission-source-details.guard';
import { EmissionSummaryDetailsGuard } from './fuels-and-equipment/emission-summaries/emission-summary-details/emission-summary-details.guard';
import { PermitMeasurementDeviceDetailsGuard } from './fuels-and-equipment/measurement-devices/measurement-device-details/measurement-device-details.guard';
import { SourceStreamDetailsGuard } from './fuels-and-equipment/source-streams/source-stream-details/source-stream-details.guard';
import {
  PermitApplicationInstallationDetailsComponent,
  PermitApplicationInstallationDetailsDescriptionComponent,
  PermitApplicationInstallationDetailsEstimatedEmissionsComponent,
  PermitApplicationInstallationDetailsOtherPermitsComponent,
  PermitApplicationInstallationDetailsRegulatedActivitiesComponent,
} from './installation-details';
import { EnvironmentalSystemComponent } from './management-procedures/environmental-system/environmental-system.component';
import { ManagementProceduresComponent } from './management-procedures/management-procedure-form/management-procedures.component';
import { ManagementProceduresBodyPipe } from './management-procedures/management-procedure-form/management-procedures-body.pipe';
import { ManagementProceduresHeadingPipe } from './management-procedures/management-procedure-form/management-procedures-heading.pipe';
import { ManagementProceduresSummaryComponent } from './management-procedures/management-procedures-form-summary/management-procedures-summary.component';
import { MonitoringRolesComponent } from './management-procedures/monitoring-roles/monitoring-roles.component';
import { MMPEnergyFlowsStepGuard } from './mmp-energy-flows/mmp-energy-flows-summary/mmp-energy-flows-step-guard';
import { MMPEnergyFlowsSummaryGuard } from './mmp-energy-flows/mmp-energy-flows-summary/mmp-energy-flows-summary-guard';
import { ConnectionDetailsGuard } from './mmp-installation-description/connection-details/connection-details.guard';
import { AddPhysicalPartComponent } from './mmp-methods/add-physical-part/add-physical-part.component';
import { AvoidDoubleCountComponent } from './mmp-methods/avoid-double-count/avoid-double-count.component';
import { DeletePhysicalPartComponent } from './mmp-methods/delete-physical-part/delete-physical-part.component';
import { MMPMethodsStepGuard } from './mmp-methods/methods-step-guard';
import { MethodsSummaryComponent } from './mmp-methods/methods-summary/methods-summary.component';
import { MethodsToAssignPartsComponent } from './mmp-methods/methods-to-assign-parts/methods-to-assign-parts.component';
import { PhysicalPartsGuardQuestionComponent } from './mmp-methods/physical-parts-guard-question.component';
import { PhysicalPartsListComponent } from './mmp-methods/physical-parts-list/physical-parts-list.component';
import { MMPProceduresStepGuard } from './mmp-procedures/mmp-procedures-summary/mmp-procedures-step-guard';
import { MmpProceduresSummaryComponent } from './mmp-procedures/mmp-procedures-summary/mmp-procedures-summary.component';
import { MMPProceduresSummaryGuard } from './mmp-procedures/mmp-procedures-summary/mmp-procedures-summary-guard';
import { MMPSubInstallationsFallbackStepGuard } from './mmp-sub-installations/fallback/sub-installations-fallback-summary/sub-installations-fallback-step-guard';
import { MMPSubInstallationsFallbackSummaryGuard } from './mmp-sub-installations/fallback/sub-installations-fallback-summary/sub-installations-fallback-summary-guard';
import { IncludeAnswerDetailsComponent } from './mmp-sub-installations/shared/include-answer-details.component';
import { ProductBenchmarkFormComponent } from './mmp-sub-installations/shared/product-benchmark-form/product-benchmark-form.component';
import { MMPSubInstallationsStepGuard } from './mmp-sub-installations/sub-installations-summary/sub-installations-step-guard';
import { MMPSubInstallationsSummaryGuard } from './mmp-sub-installations/sub-installations-summary/sub-installations-summary-guard';
import { AnswersGuard as MonitoringMethodologyPlanAnswersGuard } from './monitoring-methodology-plan/answers/answers.guard';
import { MonitoringMethodologyPlanComponent } from './monitoring-methodology-plan/monitoring-methodology-plan.component';
import { MonitoringMethodologyPlanGuard } from './monitoring-methodology-plan/monitoring-methodology-plan.guard';
import { UploadFileComponent as MonitoringMethodologyPlanUploadFileComponent } from './monitoring-methodology-plan/upload-file/upload-file.component';
import { UploadFileGuard as MonitoringMethodologyPlanUploadFileGuard } from './monitoring-methodology-plan/upload-file/upload-file.guard';
import { PermitApplicationRoutingModule } from './permit-application-routing.module';
import { ReturnForAmendsGuard } from './review/amend/return-for-amends/return-for-amends.guard';
import { DecisionContainerComponent } from './review/decision/decision-container/decision-container.component';
import { ActivationDateGuard as DeterminationActivationDateGuard } from './review/determination/activation-date/activation-date.guard';
import { AnswersGuard as DeterminationAnswersGuard } from './review/determination/answers/answers.guard';
import { DeterminationGuard } from './review/determination/determination.guard';
import { EmissionsGuard as DeterminationEmissionsGuard } from './review/determination/emissions/emissions.guard';
import { OfficialNoticeGuard as DeterminationOfficialNoticeGuard } from './review/determination/official-notice/official-notice.guard';
import { ReasonGuard as DeterminationReasonGuard } from './review/determination/reason/reason.guard';
import { SummaryGuard as DeterminationSummaryGuard } from './review/determination/summary/summary.guard';
import { NotifyOperatorGuard } from './review/notify-operator/notify-operator.guard';
import { RecallGuard } from './review/recall/recall.guard';
import { AnswersGuard as EmissionsAnswersGuard } from './shared/emissions/answers/answers.guard';
import { EmissionsGuard } from './shared/emissions/emissions.guard';
import { MeasurementDevicesTableComponent } from './shared/measurement-devices-table/measurement-devices-table.component';
import { SharedPermitModule } from './shared/shared-permit.module';
import { SummaryGuard } from './shared/summary.guard';

@NgModule({
  imports: [
    AddPhysicalPartComponent,
    AvoidDoubleCountComponent,
    DecisionContainerComponent,
    DeletePhysicalPartComponent,
    EmissionPointsTableComponent,
    EmissionSourceTableComponent,
    IncludeAnswerDetailsComponent,
    MeasurementDevicesTableComponent,
    MethodsSummaryComponent,
    MethodsToAssignPartsComponent,
    MmpProceduresSummaryComponent,
    PermitApplicationRoutingModule,
    PhysicalPartsGuardQuestionComponent,
    PhysicalPartsListComponent,
    ProductBenchmarkFormComponent,
    SharedModule,
    SharedPermitModule,
    SourceStreamsTableComponent,
  ],
  declarations: [
    AmendComponent,
    AmendSummaryComponent,
    AmendSummaryTemplateComponent,
    ApproachesHelpComponent,
    PermitApplicationInstallationDetailsComponent,
    EnvironmentalSystemComponent,
    PermitApplicationInstallationDetailsEstimatedEmissionsComponent,
    PermitApplicationInstallationDetailsDescriptionComponent,
    ManagementProceduresBodyPipe,
    ManagementProceduresComponent,
    ManagementProceduresHeadingPipe,
    ManagementProceduresSummaryComponent,
    MonitoringMethodologyPlanComponent,
    MonitoringMethodologyPlanUploadFileComponent,
    MonitoringRolesComponent,
    PermitApplicationInstallationDetailsOtherPermitsComponent,
    PermitApplicationInstallationDetailsRegulatedActivitiesComponent,
  ],
  providers: [
    AmendGuard,
    AmendSummaryGuard,
    CalculationCategoryTierDeleteGuard,
    CalculationCategoryTierGuard,
    CalculationCategoryTierWizardStepGuard,
    CalculationCategoryTransferredCO2DetailsGuard,
    ConnectionDetailsGuard,
    DeterminationActivationDateGuard,
    DeterminationAnswersGuard,
    DeterminationEmissionsGuard,
    DeterminationGuard,
    DeterminationOfficialNoticeGuard,
    DeterminationReasonGuard,
    DeterminationSummaryGuard,
    EmissionPointDetailsGuard,
    EmissionsAnswersGuard,
    EmissionsGuard,
    EmissionSourceDetailsGuard,
    EmissionSummaryDetailsGuard,
    FallbackCategoryTierCategorySummaryGuard,
    FallbackCategoryTierDeleteGuard,
    FallbackCategoryTierGuard,
    InherentCO2WizardStepGuard,
    MeasurementCategoryTierDeleteGuard,
    PermitMeasurementDeviceDetailsGuard,
    MMPEnergyFlowsStepGuard,
    MMPEnergyFlowsSummaryGuard,
    MMPMethodsStepGuard,
    MMPProceduresStepGuard,
    MMPProceduresSummaryGuard,
    MMPSubInstallationsFallbackStepGuard,
    MMPSubInstallationsFallbackSummaryGuard,
    MMPSubInstallationsStepGuard,
    MMPSubInstallationsSummaryGuard,
    MonitoringMethodologyPlanAnswersGuard,
    MonitoringMethodologyPlanGuard,
    MonitoringMethodologyPlanUploadFileGuard,
    N2oCategoryTierCategorySummaryGuard,
    N2oCategoryTierDeleteGuard,
    N2oCategoryTierGuard,
    N2oCategoryTierTransferredCO2DetailsGuard,
    NotifyOperatorGuard,
    PfcCategoryTierActivityDataAnswersGuard,
    PfcCategoryTierActivityDataGuard,
    PfcCategoryTierCategorySummaryGuard,
    PfcCategoryTierDeleteGuard,
    PfcCategoryTierEmissionFactorAnswersGuard,
    PfcCategoryTierEmissionFactorGuard,
    PfcCategoryTierGuard,
    PfcEmissionFactorAnswersGuard,
    PfcEmissionFactorGuard,
    PipelineGuard,
    RecallGuard,
    ReturnForAmendsGuard,
    SourceStreamDetailsGuard,
    SummaryGuard,
    TransferredCO2AndN2OPipelineAnswersGuard,
  ],
})
export class PermitApplicationModule {}
