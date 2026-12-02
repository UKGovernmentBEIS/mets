import { Routes } from '@angular/router';

import { PendingRequestGuard } from '@core/guards/pending-request.guard';
import {
  permitApproachTierRedirectResolver,
  permitInstallationBacklinkResolver,
} from '@permit-application/shared/utils';

import { getCategoryTierCommonRoutes } from '../shared';
import {
  PermitCalculationCategoryTierDeleteGuard,
  PermitCalculationCategoryTierGuard,
  PermitCalculationTransferredCO2DetailsGuard,
} from './category-tier';
import { samplingAnalysisGuard } from './sampling-analysis';

export const PERMIT_CALCULATIONS_ROUTES: Routes = [
  {
    path: '',
    resolve: { backlink: permitInstallationBacklinkResolver },
    data: { pageTitle: 'Calculation of CO2', hideBreadcrumb: true },
    loadComponent: () => import('.').then((c) => c.PermitCalculationApproachSummaryComponent),
  },
  {
    path: 'summary',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: 'description',
    resolve: { backlink: permitInstallationBacklinkResolver },
    data: {
      pageTitle: 'Monitoring approaches - Calculation of CO2 description',
      hideBreadcrumb: true,
      taskKey: 'monitoringApproaches.CALCULATION_CO2',
      statusKey: 'CALCULATION_CO2_Description',
    },
    loadComponent: () => import('.').then((c) => c.PermitCalculationDescriptionComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'sampling-analysis',
    resolve: { backlink: permitInstallationBacklinkResolver },
    data: {
      pageTitle: 'Monitoring approaches - Sampling plan analysis',
      hideBreadcrumb: true,
      taskKey: 'monitoringApproaches.CALCULATION_CO2.samplingPlan',
      statusKey: 'CALCULATION_CO2_Plan',
    },
    loadComponent: () => import('.').then((c) => c.PermitCalculationSamplingAnalysisComponent),
    canActivate: [samplingAnalysisGuard],
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'sampling-plan',
    resolve: { backlink: permitInstallationBacklinkResolver },
    data: {
      taskKey: 'monitoringApproaches.CALCULATION_CO2.samplingPlan.details',
      statusKey: 'CALCULATION_CO2_Plan',
      pageTitle: 'Monitoring approaches - Sampling plan',
      hideBreadcrumb: true,
    },
    loadComponent: () => import('.').then((c) => c.PermitCalculationSamplingPlanComponent),
    canActivate: [samplingAnalysisGuard],
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'appropriateness',
    resolve: { backlink: permitInstallationBacklinkResolver },
    data: {
      taskKey: 'monitoringApproaches.CALCULATION_CO2.samplingPlan.details',
      statusKey: 'CALCULATION_CO2_Plan',
      pageTitle: 'Monitoring approaches - Sampling plan appropriateness',
      hideBreadcrumb: true,
    },
    loadComponent: () => import('.').then((c) => c.PermitCalculationAppropriatenessComponent),
    canActivate: [samplingAnalysisGuard],
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'reconciliation',
    resolve: { backlink: permitInstallationBacklinkResolver },
    data: {
      taskKey: 'monitoringApproaches.CALCULATION_CO2.samplingPlan.details.yearEndReconciliation',
      statusKey: 'CALCULATION_CO2_Plan',
      pageTitle: 'Monitoring approaches - Sampling plan year end reconciliation',
      hideBreadcrumb: true,
    },
    loadComponent: () => import('.').then((c) => c.PermitColculationReconciliationComponent),
    canActivate: [samplingAnalysisGuard],
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'category-tier/:index',
    data: {
      taskKey: 'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
    },
    children: [
      {
        path: '',
        data: {
          pageTitle: 'Monitoring approaches - Calculation source stream category tier',
          backlink: '../../',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitCalculationCategoryTierComponent),
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'delete',
        data: {
          pageTitle: 'Are you sure you want to delete this source stream category?',
          backlink: '../',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitCalculationCategoryTierDeleteComponent),
        canActivate: [PermitCalculationCategoryTierDeleteGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'category',
        children: [
          {
            path: '',
            resolve: { backlink: permitApproachTierRedirectResolver },
            data: {
              pageTitle: 'Monitoring approaches - Calculation source stream category',
              hideBreadcrumb: true,
              statusKey: 'CALCULATION_CO2_Category',
            },
            loadComponent: () => import('./category-tier').then((c) => c.PermitCalculationCategoryComponent),
            canActivate: [PermitCalculationCategoryTierGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'tranferred-co2-details',
            resolve: { backlink: permitApproachTierRedirectResolver },
            data: {
              pageTitle: 'Monitoring approaches - Calculation source stream category - TransferredCO2 details page',
              hideBreadcrumb: true,
              statusKey: 'CALCULATION_CO2_Category',
            },
            loadComponent: () =>
              import('./category-tier').then((c) => c.PermitCalculationCategoryTransferredCo2DetailsComponent),
            canActivate: [PermitCalculationTransferredCO2DetailsGuard],
          },
        ],
      },
      {
        path: 'activity-data',
        data: { statusKey: 'CALCULATION_CO2_Activity_Data' },
        children: [
          {
            path: '',
            resolve: { backlink: permitApproachTierRedirectResolver },
            data: {
              pageTitle: 'Monitoring approaches - Calculation source stream category - Activity data',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('./category-tier').then((c) => c.PermitCalculationActivityDataComponent),
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'help',
            data: {
              pageTitle: 'Monitoring approaches - Calculation source stream category - Activity data content',
              hideBreadcrumb: true,
            },
            loadComponent: () => import('./category-tier').then((c) => c.PermitCalculationActivityDataHelpComponent),
          },
        ],
      },
      {
        path: 'calorific-value',
        children: getCategoryTierCommonRoutes(
          'Net calorific value',
          'CALCULATION_CO2_Calorific',
          'CALCULATION_CO2_Category_Tier',
        ),
      },
      {
        path: 'emission-factor',
        data: { includeOneThirdRoute: true },
        children: getCategoryTierCommonRoutes(
          'Emission factor',
          'CALCULATION_CO2_Emission_Factor',
          'CALCULATION_CO2_Category_Tier',
        ),
      },
      {
        path: 'oxidation-factor',
        children: getCategoryTierCommonRoutes(
          'Oxidation factor',
          'CALCULATION_CO2_Oxidation_Factor',
          'CALCULATION_CO2_Category_Tier',
        ),
      },
      {
        path: 'carbon-content',
        data: { includeOneThirdRoute: true },
        children: getCategoryTierCommonRoutes(
          'Carbon content',
          'CALCULATION_CO2_Carbon_Content',
          'CALCULATION_CO2_Category_Tier',
        ),
      },
      {
        path: 'conversion-factor',
        children: getCategoryTierCommonRoutes(
          'Conversion factor',
          'CALCULATION_CO2_Conversion_Factor',
          'CALCULATION_CO2_Category_Tier',
        ),
      },
      {
        path: 'biomass-fraction',
        children: getCategoryTierCommonRoutes(
          'Biomass fraction',
          'CALCULATION_CO2_Biomass_Fraction',
          'CALCULATION_CO2_Category_Tier',
        ),
      },
      {
        path: 'help-with-source-stream-categories',
        data: {
          pageTitle:
            'Monitoring approaches - Calculation source stream category tier - Get help with source stream categories',
          hideBreadcrumb: true,
        },
        loadComponent: () =>
          import('../define-monitoring-approaches/approaches-help').then((c) => c.PermitSourceStreamHelpComponent),
      },
      {
        path: 'help-with-calculation-approach',
        data: {
          pageTitle:
            'Monitoring approaches - Calculation source stream category tier - Get help with calculation approach and calculation parameters.',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitCalculationApproachHelpComponent),
      },
    ],
  },
];
