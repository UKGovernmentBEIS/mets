import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { PendingRequestGuard } from '@core/guards/pending-request.guard';
import { ApproachesHelpComponent } from '@permit-application/approaches/define-monitoring-approaches/approaches-help';
import { PermitConfidentialityStatementComponent } from '@permit-application/confidentiality-statement/confidentiality-statement.component';
import { ConfidentialityStatementSummaryComponent } from '@permit-application/confidentiality-statement/confidentiality-statement-summary/confidentiality-statement-summary.component';
import {
  EmissionPointDetailsGuard,
  EmissionSourceDetailsGuard,
  EmissionSummaryDetailsGuard,
  PermitMeasurementDeviceDetailsGuard,
  SourceStreamDetailsGuard,
} from '@permit-application/fuels-and-equipment';
import { wizardStepGuard } from '@permit-application/guards';
import {
  PermitApplicationInstallationDetailsComponent,
  PermitApplicationInstallationDetailsDescriptionComponent,
  PermitApplicationInstallationDetailsEstimatedEmissionsComponent,
  PermitApplicationInstallationDetailsOtherPermitsComponent,
  PermitApplicationInstallationDetailsRegulatedActivitiesComponent,
  PermitApplicationInstallationDetailsSummaryComponent,
} from '@permit-application/installation-details';
import { EnvironmentalSystemComponent } from '@permit-application/management-procedures/environmental-system/environmental-system.component';
import { ManagementProceduresComponent } from '@permit-application/management-procedures/management-procedure-form/management-procedures.component';
import { PermitManagementProceduresSummaryComponent } from '@permit-application/management-procedures/management-procedures-summary/permit-management-procedures-summary.component';
import { MonitoringRolesComponent } from '@permit-application/management-procedures/monitoring-roles/monitoring-roles.component';
import { ElectricityFlowsComponent } from '@permit-application/mmp-energy-flows/electricity-flows/electricity-flows.component';
import { FuelInputFlowsComponent } from '@permit-application/mmp-energy-flows/fuel-input-flows.component';
import { MeasurableHeatFlowsComponent } from '@permit-application/mmp-energy-flows/measurable-heat-flows/measurable-heat-flows.component';
import { MMPEnergyFlowsStepGuard } from '@permit-application/mmp-energy-flows/mmp-energy-flows-summary/mmp-energy-flows-step-guard';
import { MmpEnergyFlowsSummaryComponent } from '@permit-application/mmp-energy-flows/mmp-energy-flows-summary/mmp-energy-flows-summary.component';
import { MMPEnergyFlowsSummaryGuard } from '@permit-application/mmp-energy-flows/mmp-energy-flows-summary/mmp-energy-flows-summary-guard';
import { WasteGasFlowsComponent } from '@permit-application/mmp-energy-flows/waste-gas-flows/waste-gas-flows.component';
import { PermitMmpInstallationDescriptionAnswersComponent } from '@permit-application/mmp-installation-description/answers/mmp-installation-description-answers.component';
import { PermitMmpConnectionDeleteComponent } from '@permit-application/mmp-installation-description/connection-delete/connection-delete.component';
import { PermitMmpConnectionDetailsComponent } from '@permit-application/mmp-installation-description/connection-details/connection-details.component';
import { ConnectionDetailsGuard } from '@permit-application/mmp-installation-description/connection-details/connection-details.guard';
import { PermitMmpConnectionsComponent } from '@permit-application/mmp-installation-description/connections/connections.component';
import { PermitMmpFlowDiagramComponent } from '@permit-application/mmp-installation-description/mmp-flow-diagram/mmp-flow-diagram.component';
import { PermitMmpInstallationDescriptionComponent } from '@permit-application/mmp-installation-description/mmp-installation-description.component';
import { AddPhysicalPartComponent } from '@permit-application/mmp-methods/add-physical-part/add-physical-part.component';
import { AvoidDoubleCountComponent } from '@permit-application/mmp-methods/avoid-double-count/avoid-double-count.component';
import { DeletePhysicalPartComponent } from '@permit-application/mmp-methods/delete-physical-part/delete-physical-part.component';
import { MMPMethodsStepGuard } from '@permit-application/mmp-methods/methods-step-guard';
import { MethodsSummaryComponent } from '@permit-application/mmp-methods/methods-summary/methods-summary.component';
import { MethodsToAssignPartsComponent } from '@permit-application/mmp-methods/methods-to-assign-parts/methods-to-assign-parts.component';
import { methodsBacklinkResolver } from '@permit-application/mmp-methods/mmp-methods';
import { PhysicalPartsGuardQuestionComponent } from '@permit-application/mmp-methods/physical-parts-guard-question.component';
import { PhysicalPartsListComponent } from '@permit-application/mmp-methods/physical-parts-list';
import { AssignmentOfResponsibilitiesComponent } from '@permit-application/mmp-procedures/assignment-of-responsibilities/assignment-of-responsibilities.component';
import { ControlActivitiesComponent } from '@permit-application/mmp-procedures/control-activities/control-activities.component';
import { DataFlowActivitiesComponent } from '@permit-application/mmp-procedures/data-flow-activities/data-flow-activities.component';
import { MMPProceduresStepGuard } from '@permit-application/mmp-procedures/mmp-procedures-summary/mmp-procedures-step-guard';
import { MmpProceduresSummaryComponent } from '@permit-application/mmp-procedures/mmp-procedures-summary/mmp-procedures-summary.component';
import { MMPProceduresSummaryGuard } from '@permit-application/mmp-procedures/mmp-procedures-summary/mmp-procedures-summary-guard';
import { MonitoringPlanAppropriatenessComponent } from '@permit-application/mmp-procedures/monitoring-plan-appropriateness/monitoring-plan-appropriateness.component';
import { AnnualProductionLevelComponent } from '@permit-application/mmp-sub-installations/annual-production-levels/annual-production-levels.component';
import { DeleteSubInstallationComponent } from '@permit-application/mmp-sub-installations/delete-sub-installation/delete-sub-installation.component';
import { DirectlyAttributableEmissionsComponent } from '@permit-application/mmp-sub-installations/directly-attributable-emissions/directly-attributable-emissions.component';
import { ExchangeabilityComponent } from '@permit-application/mmp-sub-installations/exchangeability/exchangeability.component';
import { AnnualActivityLevelsFuelComponent } from '@permit-application/mmp-sub-installations/fallback/annual-activity-levels-fuel/annual-activity-levels-fuel.component';
import { AnnualActivityLevelsHeatComponent } from '@permit-application/mmp-sub-installations/fallback/annual-activity-levels-heat/annual-activity-levels-heat.component';
import { AnnualActivityLevelsProcessComponent } from '@permit-application/mmp-sub-installations/fallback/annual-activity-levels-process/annual-activity-levels-process.component';
import { DirectlyAttributableEmissionsFAComponent } from '@permit-application/mmp-sub-installations/fallback/directly-attributable-emissions/directly-attributable-emissions.component';
import { FuelInputRelevantEmissionFactorFAComponent } from '@permit-application/mmp-sub-installations/fallback/fuel-input-relevant-emission-factor/fuel-input-relevant-emission-factor.component';
import { MeasurableHeatExportedComponent } from '@permit-application/mmp-sub-installations/fallback/measurable-heat-exported/measurable-heat-exported.component';
import { MeasurableHeatImportedComponent } from '@permit-application/mmp-sub-installations/fallback/measurable-heat-imported/measurable-heat-imported.component';
import { MeasurableHeatProducedComponent } from '@permit-application/mmp-sub-installations/fallback/measurable-heat-produced/measurable-heat-produced.component';
import { MMPSubInstallationsFallbackStepGuard } from '@permit-application/mmp-sub-installations/fallback/sub-installations-fallback-summary/sub-installations-fallback-step-guard';
import { SubInstallationsFallbackSummaryComponent } from '@permit-application/mmp-sub-installations/fallback/sub-installations-fallback-summary/sub-installations-fallback-summary.component';
import { MMPSubInstallationsFallbackSummaryGuard } from '@permit-application/mmp-sub-installations/fallback/sub-installations-fallback-summary/sub-installations-fallback-summary-guard';
import { FuelInputRelevantEmissionFactorComponent } from '@permit-application/mmp-sub-installations/fuel-input-relevant-emission-factor/fuel-input-relevant-emission-factor.component';
import { ImportedExportedMeasurableHeatComponent } from '@permit-application/mmp-sub-installations/imported-exported-measurable-heat/imported-exported-measurable-heat.component';
import { ImportedMeasureableHeatFlowsComponent } from '@permit-application/mmp-sub-installations/imported-measureable-heat-flows/imported-measureable-heat-flows.component';
import { MmpSubInstallationsComponent } from '@permit-application/mmp-sub-installations/mmp-sub-installations.component';
import {
  resolveDirectlyAttributableEmissionsFABackLink,
  resolveImportedMeasureableHeatFlowsBackLink,
} from '@permit-application/mmp-sub-installations/mmp-sub-installations-status';
import { CalculationAromaticsComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-aromatics/calculation-aromatics.component';
import { CalculationDolimeComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-dolime/calculation-dolime.component';
import { CalculationEthyleneOxideGlycolsComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-ethylene-oxide-glycols/calculation-ethylene-oxide-glycols.component';
import { CalculationHydrogenComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-hydrogen/calculation-hydrogen.component';
import { CalculationLimeComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-lime/calculation-lime.component';
import { CalculationRefineryProductsComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-refinery-products/calculation-refinery-products.component';
import { CalculationSteamCrackingComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-steam-cracking/calculation-steam-cracking.component';
import { CalculationSynthesisGasComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-synthesis-gas/calculation-synthesis-gas.component';
import { CalculationVinylChlorideMonomerComponent } from '@permit-application/mmp-sub-installations/special-product-benchmarks/calculation-vinyl-chloride-monomer/calculation-vinyl-chloride-monomer.component';
import { SubInstallationDetailsComponent } from '@permit-application/mmp-sub-installations/sub-installation-details/sub-installation-details.component';
import { SubInstallationFallbackDetailsComponent } from '@permit-application/mmp-sub-installations/sub-installation-fallback-details/sub-installation-fallback-details.component';
import { MMPSubInstallationsStepGuard } from '@permit-application/mmp-sub-installations/sub-installations-summary/sub-installations-step-guard';
import { SubInstallationsSummaryComponent } from '@permit-application/mmp-sub-installations/sub-installations-summary/sub-installations-summary.component';
import { MMPSubInstallationsSummaryGuard } from '@permit-application/mmp-sub-installations/sub-installations-summary/sub-installations-summary-guard';
import { WasteGasBalanceComponent } from '@permit-application/mmp-sub-installations/waste-gas-balance/waste-gas-balance.component';
import { MonitoringMethodologyPlanComponent } from '@permit-application/monitoring-methodology-plan/monitoring-methodology-plan.component';
import { MonitoringMethodologyPlanGuard } from '@permit-application/monitoring-methodology-plan/monitoring-methodology-plan.guard';
import { PermitTypeComponent } from '@permit-application/permit-type/permit-type.component';
import { PermitTypeSummaryComponent } from '@permit-application/permit-type/permit-type-summary/permit-type-summary.component';
import {
  fuelsAndEquipmentRedirectResolver,
  permitInstallationBacklinkResolver,
  permitInstallationDeterminationBacklinkResolver,
} from '@permit-application/shared/utils';
import { PaymentNotCompletedComponent } from '@shared/components/payment-not-completed/payment-not-completed.component';
import { PeerReviewComponent } from '@shared/components/peer-review/peer-review.component';
import { PeerReviewDecisionComponent } from '@shared/components/peer-review-decision/peer-review-decision.component';
import { PeerReviewDecisionGuard } from '@shared/components/peer-review-decision/peer-review-decision.guard';
import { PeerReviewSubmittedComponent } from '@shared/components/peer-review-decision/timeline/peer-review-submitted.component';
import { PaymentCompletedGuard } from '@shared/guards/payment-completed.guard';

import { AnswersComponent as PeerReviewDecisionAnswersComponent } from '../../shared/components/peer-review-decision/answers/answers.component';
import { AnswersGuard as PeerReviewDecisionAnswersGuard } from '../../shared/components/peer-review-decision/answers/answers.guard';
import { ConfirmationComponent as PeerReviewDecisionConfirmationComponent } from '../../shared/components/peer-review-decision/confirmation/confirmation.component';
import { PermitMmpAnswersComponent as MonitoringMethodologyPlanAnswersComponent } from '../monitoring-methodology-plan/answers/answers.component';
import { AnswersGuard as MonitoringMethodologyPlanAnswersGuard } from '../monitoring-methodology-plan/answers/answers.guard';
import { UploadFileComponent as MonitoringMethodologyPlanUploadFileComponent } from '../monitoring-methodology-plan/upload-file/upload-file.component';
import { UploadFileGuard as MonitoringMethodologyPlanUploadFileGuard } from '../monitoring-methodology-plan/upload-file/upload-file.guard';
import { PermitRoute } from '../permit-route.interface';
import { ConfirmationComponent as ReturnForAmendsConfirmationComponent } from './amend/return-for-amends/confirmation/confirmation.component';
import { ReturnForAmendsComponent } from './amend/return-for-amends/return-for-amends.component';
import { ReturnForAmendsGuard } from './amend/return-for-amends/return-for-amends.guard';
import { ActivationDateComponent } from './determination/activation-date/activation-date.component';
import { ActivationDateGuard } from './determination/activation-date/activation-date.guard';
import { AnswersComponent } from './determination/answers/answers.component';
import { AnswersGuard } from './determination/answers/answers.guard';
import { EmissionsComponent } from './determination/emissions/emissions.component';
import { EmissionsGuard } from './determination/emissions/emissions.guard';
import { FirstYearComponent } from './determination/first-year/first-year.component';
import { OfficialNoticeComponent } from './determination/official-notice/official-notice.component';
import { OfficialNoticeGuard } from './determination/official-notice/official-notice.guard';
import { ReasonComponent } from './determination/reason/reason.component';
import { ReasonGuard } from './determination/reason/reason.guard';
import { SummaryComponent } from './determination/summary/summary.component';
import { SummaryGuard } from './determination/summary/summary.guard';
import { InherentCO2Component } from './inherent-co2/inherent-co2.component';
import { NitrousOxideComponent } from './nitrous-oxide/nitrous-oxide.component';
import { NotifyOperatorComponent } from './notify-operator/notify-operator.component';
import { NotifyOperatorGuard } from './notify-operator/notify-operator.guard';
import { PfcComponent } from './pfc/pfc.component';
import { ConfirmationComponent as RecallConfirmationComponent } from './recall/confirmation/confirmation.component';
import { RecallComponent } from './recall/recall.component';
import { RecallGuard } from './recall/recall.guard';
import { TransferredCO2Component } from './transferred-co2/transferred-co2.component';

// TODO permit: after permit redesign this should be removed and permit review routes must be the same as operators
export const routes: PermitRoute[] = [
  {
    path: 'permit-type',
    data: { permitTask: 'permitType', groupKey: 'PERMIT_TYPE' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Permit type', hideBreadcrumb: true },
        component: PermitTypeComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Permit type - Summary page', hideBreadcrumb: true },
        component: PermitTypeSummaryComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'installation-details',
    data: { groupKey: 'INSTALLATION_DETAILS' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Installation and operator details', hideBreadcrumb: true },
        canActivate: [wizardStepGuard],
        component: PermitApplicationInstallationDetailsComponent,
      },
      {
        path: 'other-permits',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Other environmental permits or licences', hideBreadcrumb: true },
        component: PermitApplicationInstallationDetailsOtherPermitsComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'description',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Description of the installation', hideBreadcrumb: true },
        component: PermitApplicationInstallationDetailsDescriptionComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'regulated-activities',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Select the regulated activities that happen at the installation', hideBreadcrumb: true },
        component: PermitApplicationInstallationDetailsRegulatedActivitiesComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'category',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Estimated annual CO2e', hideBreadcrumb: true },
        component: PermitApplicationInstallationDetailsEstimatedEmissionsComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Check your aswers', hideBreadcrumb: true },
        canActivate: [wizardStepGuard],
        component: PermitApplicationInstallationDetailsSummaryComponent,
      },
    ],
  },
  {
    path: 'management-procedures',
    data: { groupKey: 'MANAGEMENT_PROCEDURES' },
    children: [
      {
        path: '',
        data: { backlink: '../', pageTitle: 'Management procedures - Summary page', hideBreadcrumb: true },
        component: PermitManagementProceduresSummaryComponent,
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'monitoring-roles',
        data: { backlink: '../', pageTitle: 'Monitoring and reporting roles', hideBreadcrumb: true },
        canDeactivate: [PendingRequestGuard],
        component: MonitoringRolesComponent,
      },
      {
        path: 'responsibilities',
        data: {
          permitTask: 'assignmentOfResponsibilities',
          pageTitle: 'Assignment of responsibilities',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'appropriateness',
        data: {
          permitTask: 'monitoringPlanAppropriateness',
          pageTitle: 'Monitoring plan appropriateness',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'data-flow-activities',
        data: {
          backlink: '../',
          permitTask: 'dataFlowActivities',
          pageTitle: 'Data flow activities',
          hideBreadcrumb: true,
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'qa-activities',
        data: {
          permitTask: 'qaDataFlowActivities',
          pageTitle: 'Quality assurance of IT used for data flow activities',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'review-validation',
        data: {
          permitTask: 'reviewAndValidationOfData',
          pageTitle: 'Review and validation of data',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'assess-control-risk',
        data: {
          backlink: '../',
          permitTask: 'assessAndControlRisk',
          pageTitle: 'Assessing and controlling risks',
          hideBreadcrumb: true,
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'qa-metering-measuring',
        data: {
          permitTask: 'qaMeteringAndMeasuringEquipment',
          pageTitle: 'Quality assurance of metering and measuring equipment',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'corrections',
        data: {
          permitTask: 'correctionsAndCorrectiveActions',
          pageTitle: 'Corrections and corrective actions',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'outsourced-activities',
        data: {
          permitTask: 'controlOfOutsourcedActivities',
          pageTitle: 'Control of outsourced activities',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'record-keeping',
        data: {
          permitTask: 'recordKeepingAndDocumentation',
          pageTitle: 'Record keeping and documentation',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: ManagementProceduresComponent,
      },
      {
        path: 'environmental-system',
        data: {
          permitTask: 'environmentalManagementSystem',
          pageTitle: 'Environmental management system',
          hideBreadcrumb: true,
          backlink: '../',
        },
        canDeactivate: [PendingRequestGuard],
        component: EnvironmentalSystemComponent,
      },
    ],
  },
  {
    path: 'monitoring-methodology-plan',
    data: { permitTask: 'monitoringMethodologyPlans', groupKey: 'MONITORING_METHODOLOGY_PLAN' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Monitoring Methodology Plan', hideBreadcrumb: true },
        component: MonitoringMethodologyPlanComponent,
        canActivate: [MonitoringMethodologyPlanGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'upload-file',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Monitoring Methodology Plan - Upload file', hideBreadcrumb: true },
        component: MonitoringMethodologyPlanUploadFileComponent,
        canActivate: [MonitoringMethodologyPlanUploadFileGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Monitoring Methodology Plan - Summary page', hideBreadcrumb: true },
        component: MonitoringMethodologyPlanAnswersComponent,
        canActivate: [MonitoringMethodologyPlanAnswersGuard], //SummaryGuard
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'mmp-installation-description',
    data: { permitTask: 'monitoringMethodologyPlans', groupKey: 'MMP_INSTALLATION_DESCRIPTION' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: {
          pageTitle: 'Monitoring Methodology Plan - Describe the installation and its main processes',
          hideBreadcrumb: true,
        },
        component: PermitMmpInstallationDescriptionComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'upload-file',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Monitoring Methodology Plan - Upload a flow diagram', hideBreadcrumb: true },
        component: PermitMmpFlowDiagramComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'connections',
        children: [
          {
            path: '',
            resolve: { backlink: permitInstallationBacklinkResolver },
            data: {
              pageTitle: 'Monitoring Methodology Plan - Connections to other ETS installations or non-ETS entities',
              hideBreadcrumb: true,
            },
            component: PermitMmpConnectionsComponent,
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add',
            data: {
              pageTitle: 'Monitoring Methodology Plan - Add a connection to an installation or entity',
              hideBreadcrumb: true,
              backlink: '../',
            },
            component: PermitMmpConnectionDetailsComponent,
            canActivate: [ConnectionDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':connectionIndex',
            data: {
              pageTitle: 'Monitoring Methodology Plan - Add a connection to an installation or entity',
              hideBreadcrumb: true,
              backlink: '../',
            },
            component: PermitMmpConnectionDetailsComponent,
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete/:connectionIndex',
            data: {
              pageTitle: 'Monitoring Methodology Plan - Are you sure you want to delete this connection?',
              hideBreadcrumb: true,
              backlink: '../../',
            },
            component: PermitMmpConnectionDeleteComponent,
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Check your answers', hideBreadcrumb: true },
        component: PermitMmpInstallationDescriptionAnswersComponent,
        canActivate: [wizardStepGuard],
      },
    ],
  },
  {
    path: 'mmp-sub-installations',
    data: { permitTask: 'monitoringMethodologyPlans', groupKey: 'MMP_SUB_INSTALLATION', backlink: '../' },
    children: [
      {
        path: '',
        data: { pageTitle: 'Sub-installations', hideBreadcrumb: true },
        component: MmpSubInstallationsComponent,
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'sub-installation-details',
        data: { pageTitle: 'Sub-installation details', backlink: '../', hideBreadcrumb: true },
        component: SubInstallationDetailsComponent,
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'sub-installation-fallback-details',
        data: { pageTitle: 'Sub-installation fallback details', backlink: '../', hideBreadcrumb: true },
        component: SubInstallationFallbackDetailsComponent,
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'fallback/:subInstallationNo',
        children: [
          {
            path: '',
            resolve: {
              backlink: permitInstallationBacklinkResolver,
            },
            data: { pageTitle: 'Sub-installation fallback details', hideBreadcrumb: true },
            component: SubInstallationFallbackDetailsComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'annual-activity-levels-heat',
            data: { pageTitle: 'Annual activity levels', backlink: '../', hideBreadcrumb: true },
            component: AnnualActivityLevelsHeatComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'annual-activity-levels-fuel',
            data: { pageTitle: 'Annual activity levels', backlink: '../', hideBreadcrumb: true },
            component: AnnualActivityLevelsFuelComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'annual-activity-levels-process',
            data: { pageTitle: 'Annual activity levels', backlink: '../', hideBreadcrumb: true },
            component: AnnualActivityLevelsProcessComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'directly-attributable-emissions',
            resolve: {
              backlinkUrl: resolveDirectlyAttributableEmissionsFABackLink,
            },
            data: {
              pageTitle: 'Directly attributable emissions',
              backlink: ({ backlinkUrl }) => backlinkUrl,
              hideBreadcrumb: true,
            },
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            component: DirectlyAttributableEmissionsFAComponent,
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'fuel-input-relevant-emission-factor',
            data: {
              pageTitle: 'Fuel input and relevant emission factor',
              backlink: '../directly-attributable-emissions/',
              hideBreadcrumb: true,
            },
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            component: FuelInputRelevantEmissionFactorFAComponent,
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'measurable-heat-exported',
            data: {
              pageTitle: 'Measurable heat exported',
              backlink: '../fuel-input-relevant-emission-factor',
              hideBreadcrumb: true,
            },
            component: MeasurableHeatExportedComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'measurable-heat-produced',
            data: {
              pageTitle: 'Measurable heat produced',
              backlink: '../fuel-input-relevant-emission-factor',
              hideBreadcrumb: true,
            },
            component: MeasurableHeatProducedComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'measurable-heat-imported',
            data: {
              pageTitle: 'Measurable heat imported',
              backlink: '../measurable-heat-produced',
              hideBreadcrumb: true,
            },
            component: MeasurableHeatImportedComponent,
            canActivate: [MMPSubInstallationsFallbackStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'summary',
            data: {
              pageTitle: 'Check your answers',
              hideBreadcrumb: true,
              backlink: '../../../',
            },
            component: SubInstallationsFallbackSummaryComponent,
            canActivate: [MMPSubInstallationsFallbackSummaryGuard],
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: ':subInstallationNo',
        children: [
          {
            path: '',
            resolve: {
              backlink: permitInstallationBacklinkResolver,
            },
            data: { pageTitle: 'Sub-installation details', hideBreadcrumb: true },
            component: SubInstallationDetailsComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },

          {
            path: 'annual-production-level',
            data: { pageTitle: 'Annual production levels (activity)', backlink: '../', hideBreadcrumb: true },
            component: AnnualProductionLevelComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'exchangeability',
            data: {
              pageTitle: 'Exchangeability of fuel and electricity',
              backlink: '../annual-production-level',
              hideBreadcrumb: true,
            },
            component: ExchangeabilityComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'imported-measureable-heat-flows',
            resolve: {
              backlinkUrl: resolveImportedMeasureableHeatFlowsBackLink,
            },
            data: {
              pageTitle: 'Imported measurable heat flows from non-ETS',
              backlink: ({ backlinkUrl }) => backlinkUrl,
              hideBreadcrumb: true,
            },
            component: ImportedMeasureableHeatFlowsComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'directly-attributable-emissions',
            data: {
              pageTitle: 'Directly attributable emissions',
              backlink: '../imported-measureable-heat-flows',
              hideBreadcrumb: true,
            },
            component: DirectlyAttributableEmissionsComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'fuel-input-relevant-emission-factor',
            data: {
              pageTitle: 'Fuel input and relevant emission factor',
              backlink: '../directly-attributable-emissions',
              hideBreadcrumb: true,
            },
            component: FuelInputRelevantEmissionFactorComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'imported-exported-measurable-heat',
            data: {
              pageTitle: 'Imported and exported measurable heat',
              backlink: '../fuel-input-relevant-emission-factor',
              hideBreadcrumb: true,
            },
            component: ImportedExportedMeasurableHeatComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'waste-gas-balance',
            data: {
              pageTitle: 'Waste gas balance',
              backlink: '../imported-exported-measurable-heat',
              hideBreadcrumb: true,
            },
            component: WasteGasBalanceComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-refinery-products',
            data: {
              pageTitle: 'Calculation of historical activity levels for refinery products',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationRefineryProductsComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-lime',
            data: {
              pageTitle: 'Calculation of historical activity levels for lime',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationLimeComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-dolime',
            data: {
              pageTitle: 'Calculation of historical activity levels for dolime',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationDolimeComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-steam-cracking',
            data: {
              pageTitle: 'Calculation of historical activity levels for steam cracking',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationSteamCrackingComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-aromatics',
            data: {
              pageTitle: 'Calculation of historical activity levels for aromatics',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationAromaticsComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-hydrogen',
            data: {
              pageTitle: 'Calculation of historical activity levels for hydrogen',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationHydrogenComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-synthesis-gas',
            data: {
              pageTitle: 'Calculation of historical activity levels for synthesis gas',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationSynthesisGasComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-ethylene-oxide-ethylene-glycols',
            data: {
              pageTitle: 'Calculation of historical activity levels for ethylene oxide and ethylene glycols',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationEthyleneOxideGlycolsComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'calculation-vinyl-chloride-monomer',
            data: {
              pageTitle: 'Calculation of historical activity levels for vinyl chloride monomer',
              backlink: '../waste-gas-balance',
              hideBreadcrumb: true,
            },
            component: CalculationVinylChlorideMonomerComponent,
            canActivate: [MMPSubInstallationsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'summary',
            data: {
              pageTitle: 'Check your answers',
              hideBreadcrumb: true,
              backlink: '../../',
            },
            component: SubInstallationsSummaryComponent,
            canActivate: [MMPSubInstallationsSummaryGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete',
            data: {
              pageTitle: 'Are you sure you want to delete this Sub-installation?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            component: DeleteSubInstallationComponent,
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
    ],
  },
  {
    path: 'mmp-methods',
    data: { permitTask: 'monitoringMethodologyPlans', groupKey: 'MMP_METHODS' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: {
          pageTitle:
            'Are there any physical parts of the installation or units which serve more than one sub-installation?',
          hideBreadcrumb: true,
        },
        component: PhysicalPartsGuardQuestionComponent,
        canActivate: [MMPMethodsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'physical-parts-list',
        children: [
          {
            path: '',
            data: { pageTitle: 'Physical parts of the installation', backlink: '..', hideBreadcrumb: true },
            component: PhysicalPartsListComponent,
            canActivate: [MMPMethodsStepGuard],
          },
          {
            path: 'remove/:id',
            data: {
              pageTitle: 'Are you sure you want to delete this physical part?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            component: DeletePhysicalPartComponent,
            canActivate: [MMPMethodsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add-part',
            data: {
              pageTitle: 'Add a physical part of the installation or unit that serves more than one sub-installation',
              backlink: '../',
              hideBreadcrumb: true,
            },
            component: AddPhysicalPartComponent,
            canActivate: [MMPMethodsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':id',
            data: {
              pageTitle: 'Add a physical part of the installation or unit that serves more than one sub-installation',
              backlink: '../',
              hideBreadcrumb: true,
            },
            component: AddPhysicalPartComponent,
            canActivate: [MMPMethodsStepGuard],
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'assign-parts',
        data: {
          pageTitle: 'Methods to assign parts of installations',
          backlink: '../physical-parts-list',
          hideBreadcrumb: true,
        },
        component: MethodsToAssignPartsComponent,
        canActivate: [MMPMethodsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'avoid-double-count',
        resolve: {
          backlink: methodsBacklinkResolver,
        },
        data: {
          pageTitle: 'Methods to assign parts of installations',
          backlink: '../assign-parts',
          hideBreadcrumb: true,
        },
        component: AvoidDoubleCountComponent,
        canActivate: [MMPMethodsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        data: {
          pageTitle: 'Check your answers',
          backlink: '../..',
          hideBreadcrumb: true,
        },
        component: MethodsSummaryComponent,
        canActivate: [MMPMethodsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'mmp-procedures',
    data: { permitTask: 'monitoringMethodologyPlans', groupKey: 'MMP_PROCEDURES' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: {
          pageTitle: 'Assignment of responsibilities',
          hideBreadcrumb: true,
        },
        component: AssignmentOfResponsibilitiesComponent,
        canActivate: [MMPProceduresStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'monitoring-plan-appropriateness',
        data: {
          pageTitle: 'Monitoring plan appropriateness',
          backlink: '../',
          hideBreadcrumb: true,
        },
        component: MonitoringPlanAppropriatenessComponent,
        canActivate: [MMPProceduresStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'data-flow-activities',
        data: {
          pageTitle: 'Data flow activities',
          backlink: '../monitoring-plan-appropriateness',
          hideBreadcrumb: true,
        },
        component: DataFlowActivitiesComponent,
        canActivate: [MMPProceduresStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'control-activities',
        data: {
          pageTitle: 'Control activities',
          backlink: '../data-flow-activities',
          hideBreadcrumb: true,
        },
        component: ControlActivitiesComponent,
        canActivate: [MMPProceduresStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        data: {
          pageTitle: 'Check your answers',
          backlink: '../../',
          hideBreadcrumb: true,
        },
        component: MmpProceduresSummaryComponent,
        canActivate: [MMPProceduresSummaryGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'mmp-energy-flows',
    data: { permitTask: 'monitoringMethodologyPlans', groupKey: 'MMP_ENERGY_FLOWS' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: {
          pageTitle: 'Fuel input flows',
          hideBreadcrumb: true,
        },
        component: FuelInputFlowsComponent,
        canActivate: [MMPEnergyFlowsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'measurable-heat-flows',
        data: {
          pageTitle: 'Measurable heat flows of imports, exports, consumption and production',
          backlink: '../',
          hideBreadcrumb: true,
        },
        component: MeasurableHeatFlowsComponent,
        canActivate: [MMPEnergyFlowsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'waste-gas-flows',
        data: {
          pageTitle: 'Waste gas flows of imports, exports, consumption and production',
          backlink: '../measurable-heat-flows',
          hideBreadcrumb: true,
        },
        component: WasteGasFlowsComponent,
        canActivate: [MMPEnergyFlowsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'electricity-flows',
        data: {
          pageTitle: 'Electricity flows of imports, exports, consumption and production',
          backlink: '../waste-gas-flows',
          hideBreadcrumb: true,
        },
        component: ElectricityFlowsComponent,
        canActivate: [MMPEnergyFlowsStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        data: {
          pageTitle: 'Check your answers',
          backlink: '../../',
          hideBreadcrumb: true,
        },
        component: MmpEnergyFlowsSummaryComponent,
        canActivate: [MMPEnergyFlowsSummaryGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'define-monitoring-approaches',
    data: { permitTask: 'monitoringApproaches', groupKey: 'DEFINE_MONITORING_APPROACHES' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Define monitoring approaches', hideBreadcrumb: true },
        loadComponent: () =>
          import('../approaches/define-monitoring-approaches/approaches-add/approaches-add.component').then(
            (c) => c.PermitApproachesAddComponent,
          ),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Define monitoring approaches - Summary page', hideBreadcrumb: true },
        loadComponent: () =>
          import('../approaches/define-monitoring-approaches/approaches-summary/approaches-summary.component').then(
            (c) => c.PermitApproachesSummaryComponent,
          ),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'help-with-monitoring-approaches',
        data: {
          pageTitle: 'Define monitoring approaches - Get help with monitoring approaches',
          hideBreadcrumb: true,
        },
        component: ApproachesHelpComponent,
      },
    ],
  },
  {
    path: 'fuels-and-equipment',
    data: { permitTask: 'FUELS_AND_EQUIPMENT', groupKey: 'FUELS_AND_EQUIPMENT' },
    children: [
      {
        path: '',
        data: { pageTitle: 'Fuels and equipment inventory - Summary page', backlink: '../', hideBreadcrumb: true },
        loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitFuelsEquipmentSummaryComponent),
      },
      {
        path: 'source-streams',
        children: [
          {
            path: '',
            data: { pageTitle: 'Source streams (fuels and materials)', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitSourceStreamsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add',
            resolve: { backlink: fuelsAndEquipmentRedirectResolver },
            data: { pageTitle: 'Add a source stream', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitSourceStreamDetailsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':streamId',
            data: { pageTitle: 'Edit source stream', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitSourceStreamDetailsComponent),
            canActivate: [SourceStreamDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete/:streamId',
            data: {
              pageTitle: 'Are you sure you want to delete this source stream?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitSourceStreamDeleteComponent),
            canActivate: [SourceStreamDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'emission-sources',
        children: [
          {
            path: '',
            data: { pageTitle: 'Emission sources', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSourcesComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add',
            resolve: { backlink: fuelsAndEquipmentRedirectResolver },
            data: { pageTitle: 'Add an emission source', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSourceDetailsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':sourceId',
            data: { pageTitle: 'Edit emission source', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSourceDetailsComponent),
            canActivate: [EmissionSourceDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete/:sourceId',
            data: {
              pageTitle: 'Are you sure you want to delete this emission source?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSourceDeleteComponent),
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'emission-points',
        data: { permitTask: 'emissionPoints' },
        children: [
          {
            path: '',
            data: { pageTitle: 'Emission points', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionPointsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add',
            resolve: { backlink: fuelsAndEquipmentRedirectResolver },
            data: { pageTitle: 'Add an emission point', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionPointDetailsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':emissionPointId',
            data: { pageTitle: 'Edit emission point', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionPointDetailsComponent),
            canActivate: [EmissionPointDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete/:emissionPointId',
            data: {
              pageTitle: 'Are you sure you want to delete this emission point?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionPointDeleteComponent),
            canActivate: [EmissionPointDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'emission-summaries',
        data: { permitTask: 'emissionSummaries' },
        children: [
          {
            path: '',
            data: { pageTitle: 'Emissions summaries and regulated activities', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSummariesComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add',
            resolve: { backlink: fuelsAndEquipmentRedirectResolver },
            data: { pageTitle: 'Add an emission summary', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSummaryDetailsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':emissionSummaryIndex',
            data: { pageTitle: 'Edit emission summary', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSummaryDetailsComponent),
            canActivate: [EmissionSummaryDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete/:emissionSummaryIndex',
            data: {
              pageTitle: 'Are you sure you want to delete this emission summary?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitEmissionSummaryDeleteComponent),
            canActivate: [EmissionSummaryDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'measurement-devices',
        children: [
          {
            path: '',
            data: { pageTitle: 'Measurement devices or methods', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitMeasurementDevicesComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'add',
            resolve: { backlink: fuelsAndEquipmentRedirectResolver },
            data: { pageTitle: 'Add a measurement device or method', hideBreadcrumb: true },
            loadComponent: () =>
              import('../fuels-and-equipment').then((c) => c.PermitMeasurementDeviceDetailsComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: ':deviceId',
            data: { pageTitle: 'Edit measurement device or method', backlink: '../', hideBreadcrumb: true },
            loadComponent: () =>
              import('../fuels-and-equipment').then((c) => c.PermitMeasurementDeviceDetailsComponent),
            canActivate: [PermitMeasurementDeviceDetailsGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'delete/:deviceId',
            data: {
              pageTitle: 'Are you sure you want to delete this measurement device or method?',
              backlink: '../..',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitMeasurementDeviceDeleteComponent),
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: 'site-diagram',
        children: [
          {
            path: '',
            data: { pageTitle: 'Site diagram', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('../fuels-and-equipment').then((c) => c.PermitSiteDiagramComponent),
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
    ],
  },
  {
    path: 'additional-information',
    data: { groupKey: 'ADDITIONAL_INFORMATION' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: {
          permitTask: 'abbreviations',
          pageTitle: 'Definitions of abbreviations, acronyms and terminology',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('../additional-information').then((c) => c.PermitAbbreviationsComponent),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'additional-documents',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: {
          permitTask: 'additionalDocuments',
          pageTitle: 'Additional documents and information',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('../additional-information').then((c) => c.PermitAdditionalDocumentsComponent),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Additional information - Summary page', hideBreadcrumb: true },
        loadComponent: () =>
          import('../additional-information').then((c) => c.PermitAdditionalInformationSummaryComponent),
        canActivate: [wizardStepGuard],
      },
    ],
  },
  {
    path: 'uncertainty-analysis',
    data: { permitTask: 'uncertaintyAnalysis', groupKey: 'UNCERTAINTY_ANALYSIS' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Uncertainty analysis', hideBreadcrumb: true },
        loadComponent: () => import('../uncertainty-analysis').then((c) => c.PermitUncertaintyAnalysisComponent),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'upload-file',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Uncertainty analysis', hideBreadcrumb: true },
        loadComponent: () => import('../uncertainty-analysis').then((c) => c.PermitUncertaintyUploadFileComponent),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Uncertainty analysis - Summary page', hideBreadcrumb: true },
        loadComponent: () => import('../uncertainty-analysis').then((c) => c.PermitUncertaintySummaryComponent),
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'calculation',
    data: { permitTask: 'CALCULATION_CO2', groupKey: 'CALCULATION_CO2' },
    loadChildren: () =>
      import('../approaches/calculation/calculation.routes').then((r) => r.PERMIT_CALCULATIONS_ROUTES),
  },
  {
    path: 'measurement',
    data: { permitTask: 'MEASUREMENT_CO2', groupKey: 'MEASUREMENT_CO2' },
    loadChildren: () => import('../approaches/measurement').then((r) => r.PERMIT_MEASUREMENT_ROUTES),
  },
  {
    path: 'confidentiality-statement',
    data: { permitTask: 'confidentialityStatement', groupKey: 'CONFIDENTIALITY_STATEMENT' },
    children: [
      {
        path: '',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Confidentiality statement', hideBreadcrumb: true },
        component: PermitConfidentialityStatementComponent,
        canActivate: [wizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        resolve: { backlink: permitInstallationBacklinkResolver },
        data: { pageTitle: 'Confidentiality statement - Summary page', hideBreadcrumb: true },
        component: ConfidentialityStatementSummaryComponent,
        canActivate: [wizardStepGuard],
      },
    ],
  },
  {
    path: 'fall-back',
    data: { permitTask: 'FALLBACK', groupKey: 'FALLBACK' },
    loadChildren: () => import('../approaches/fallback/fallback-routes').then((r) => r.PERMIT_FALLBACK_ROUTES),
  },
  // TODO permit: after permit redesign the majority of the below components will be deleted
  // {
  //   path: 'fuels',
  //   data: { pageTitle: 'Fuels and equipment inventory', groupKey: 'FUELS_AND_EQUIPMENT', breadcrumb: true },
  //   component: FuelsComponent,
  // },
  {
    path: 'nitrous-oxide',
    data: { pageTitle: 'Measurement of nitrous oxide (N2O)', groupKey: 'MEASUREMENT_N2O', breadcrumb: true },
    component: NitrousOxideComponent,
  },
  {
    path: 'pfc',
    data: { pageTitle: 'Calculation of perfluorocarbons (PFC)', groupKey: 'CALCULATION_PFC', breadcrumb: true },
    component: PfcComponent,
  },
  {
    path: 'inherent-co2',
    data: { pageTitle: 'Inherent CO2', groupKey: 'INHERENT_CO2', breadcrumb: true },
    component: InherentCO2Component,
  },
  {
    path: 'transferred-co2',
    data: { pageTitle: 'Procedures for transferred CO2 or N2O', groupKey: 'TRANSFERRED_CO2_N2O', breadcrumb: true },
    component: TransferredCO2Component,
  },
  {
    path: 'determination',
    data: { statusKey: 'determination' },
    children: [
      {
        path: 'reason',
        resolve: { backlink: permitInstallationDeterminationBacklinkResolver },
        data: { pageTitle: 'Overall decision reason', hideBreadcrumb: true },
        component: ReasonComponent,
        canActivate: [ReasonGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'activation-date',
        data: { pageTitle: 'Overall decision activation date', hideBreadcrumb: true, backlink: '../reason' },
        component: ActivationDateComponent,
        canActivate: [ActivationDateGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'first-year',
        data: {
          pageTitle: 'First year of Registry reporting Obligation',
          hideBreadcrumb: true,
          backlink: '../activation-date',
        },
        component: FirstYearComponent,
        canActivate: [ActivationDateGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'official-notice',
        data: { pageTitle: 'Overall decision official notice' },
        component: OfficialNoticeComponent,
        canActivate: [OfficialNoticeGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'emissions',
        data: { pageTitle: 'Overall decision emissions' },
        component: EmissionsComponent,
        canActivate: [EmissionsGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'answers',
        data: { pageTitle: 'Overall decision - Confirm Answers', hideBreadcrumb: true, backlink: '../../' },
        component: AnswersComponent,
        canActivate: [AnswersGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'summary',
        data: { pageTitle: 'Overall decision summary', breadcrumb: true, hideBreadcrumb: true, backlink: '../../' },
        component: SummaryComponent,
        canActivate: [SummaryGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'notify-operator',
    data: { pageTitle: 'Notify operator' },
    component: NotifyOperatorComponent,
    canActivate: [NotifyOperatorGuard, PaymentCompletedGuard],
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'peer-review',
    data: { pageTitle: 'Peer review' },
    component: PeerReviewComponent,
    canActivate: [PaymentCompletedGuard],
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'peer-review-decision',
    children: [
      {
        path: '',
        data: { pageTitle: 'Peer review decision' },
        component: PeerReviewDecisionComponent,
        canActivate: [PeerReviewDecisionGuard],
      },
      {
        path: 'answers',
        data: { pageTitle: 'Peer review decision answers' },
        component: PeerReviewDecisionAnswersComponent,
        canActivate: [PeerReviewDecisionAnswersGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'confirmation',
        data: { pageTitle: 'Peer review decision confirmation' },
        component: PeerReviewDecisionConfirmationComponent,
      },
    ],
  },
  {
    path: 'peer-reviewer-submitted',
    data: { pageTitle: 'Peer review submitted' },
    component: PeerReviewSubmittedComponent,
  },
  {
    path: 'return-for-amends',
    children: [
      {
        path: '',
        data: { pageTitle: 'Return for amends' },
        component: ReturnForAmendsComponent,
        canActivate: [ReturnForAmendsGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'confirmation',
        data: { pageTitle: 'Return for amends confirmation' },
        component: ReturnForAmendsConfirmationComponent,
      },
    ],
  },
  {
    path: 'recall-from-amends',
    children: [
      {
        path: '',
        data: { pageTitle: 'Recall from amends' },
        component: RecallComponent,
        canActivate: [RecallGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'confirmation',
        data: { pageTitle: 'Recall from amends confirmation' },
        component: RecallConfirmationComponent,
      },
    ],
  },
  {
    path: 'payment-not-completed',
    component: PaymentNotCompletedComponent,
  },
  {
    path: 'tasks',
    loadChildren: () => import('./../../tasks/tasks.module').then((m) => m.TasksModule),
  },
  {
    path: 'rfi',
    loadChildren: () => import('../../rfi/rfi.module').then((m) => m.RfiModule),
  },
  {
    path: 'rde',
    loadChildren: () => import('../../rde/rde.module').then((m) => m.RdeModule),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReviewRoutingModule {}
