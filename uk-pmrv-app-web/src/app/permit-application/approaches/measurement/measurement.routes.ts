import { Routes } from '@angular/router';

import { PendingRequestGuard } from '@core/guards/pending-request.guard';
import { permitApproachTierRedirectResolver } from '@permit-application/shared/utils';

import { getCategoryTierCommonRoutes } from '../shared';
import { categoryTierWizardStepGuard, PermitMeasurementCategoryTierDeleteGuard } from './category-tier';

export const PERMIT_MEASUREMENT_ROUTES: Routes = [
  {
    path: '',
    data: { pageTitle: 'Measurement of CO2', backlink: '../', hideBreadcrumb: true },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementApproachSummaryComponent),
  },
  {
    path: 'summary',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: 'description',
    data: {
      pageTitle: 'Monitoring approaches - Measurement approach description',
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2',
      statusKey: 'MEASUREMENT_CO2_Description',
      hideBreadcrumb: true,
      backlink: '../',
    },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementDescriptionComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'emissions',
    data: {
      pageTitle: 'Monitoring approaches - Determination of emissions by measurement',
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2.emissionDetermination',
      statusKey: 'MEASUREMENT_CO2_Emission',
      hideBreadcrumb: true,
      backlink: '../',
    },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementProcedureComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'reference',
    data: {
      pageTitle: 'Monitoring approaches - Determination of reference period',
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2.referencePeriodDetermination',
      statusKey: 'MEASUREMENT_CO2_Reference',
      hideBreadcrumb: true,
      backlink: '../',
    },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementProcedureComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'gasflow',
    data: {
      pageTitle: 'Monitoring approaches - Calculation of gas flow',
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2.gasFlowCalculation',
      statusKey: 'MEASUREMENT_CO2_Gasflow',
      hideBreadcrumb: true,
      backlink: '../',
    },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementOptionalComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'biomass',
    data: {
      pageTitle: 'Monitoring approaches - Biomass emissions',
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2.biomassEmissions',
      statusKey: 'MEASUREMENT_CO2_Biomass',
      hideBreadcrumb: true,
      backlink: '../',
    },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementOptionalComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'corroborating',
    data: {
      pageTitle: 'Monitoring approaches - Corroborating calculations',
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2.corroboratingCalculations',
      statusKey: 'MEASUREMENT_CO2_Corroborating',
      hideBreadcrumb: true,
      backlink: '../',
    },
    loadComponent: () => import('.').then((c) => c.PermitMeasurementProcedureComponent),
    canDeactivate: [PendingRequestGuard],
  },
  {
    path: 'category-tier/:index',
    data: {
      taskKey: 'monitoringApproaches.MEASUREMENT_CO2.emissionPointCategoryAppliedTiers',
    },
    children: [
      {
        path: '',
        resolve: { backlink: permitApproachTierRedirectResolver },
        data: {
          pageTitle: 'Monitoring approaches - Measurement (MSR) emission point category',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitMeasurementCategoryComponent),
        canActivate: [categoryTierWizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'tranferred-co2-details',
        resolve: { backlink: permitApproachTierRedirectResolver },
        data: {
          pageTitle: 'Monitoring approaches - Measurement emission point category - TransferredCO2 details page',
          hideBreadcrumb: true,
        },
        canActivate: [categoryTierWizardStepGuard],
        loadComponent: () => import('./category-tier').then((c) => c.PermitMeasurementTransferredCo2DetailsComponent),
      },
      {
        path: 'emissions',
        resolve: { backlink: permitApproachTierRedirectResolver },
        data: {
          pageTitle: 'Measured emissions',
          taskKey: 'MEASUREMENT_CO2',
          statusKey: 'MEASUREMENT_CO2_Measured_Emissions',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitMeasurementCategoryTierEmissionsComponent),
        canActivate: [categoryTierWizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'applied-standard',
        resolve: { backlink: permitApproachTierRedirectResolver },
        data: {
          pageTitle: 'Monitoring approaches - Measurement emission point category applied standard',
          statusKey: 'MEASUREMENT_CO2_Applied_Standard',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitMeasurementCo2AppliedStandardComponent),
        canActivate: [categoryTierWizardStepGuard],
        canDeactivate: [PendingRequestGuard],
      },
      ...getCategoryTierCommonRoutes(
        'Biomass fraction',
        'MEASUREMENT_CO2_Biomass_Fraction',
        'MEASUREMENT_CO2_Category_Tier',
      ),
      {
        path: 'biomass-fraction',
        pathMatch: 'full',
        redirectTo: 'entry-step',
      },
      {
        path: 'biomass-fraction/default-value',
        pathMatch: 'full',
        redirectTo: 'default-value',
      },
      {
        path: 'biomass-fraction/analysis-method-used',
        pathMatch: 'full',
        redirectTo: 'analysis-method-used',
      },
      {
        path: 'summary',
        resolve: { backlink: permitApproachTierRedirectResolver },
        data: {
          pageTitle: 'Monitoring approaches - Measurement (MSR) emission point category tier',
          hideBreadcrumb: true,
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitMeasurementCategoryTierSummaryComponent),
        canActivate: [categoryTierWizardStepGuard],
      },
      {
        path: 'delete',
        data: {
          pageTitle: 'Are you sure you want to delete this emission point category?',
          hideBreadcrumb: true,
          backlink: '../',
        },
        loadComponent: () => import('./category-tier').then((c) => c.PermitMeasurementCategoryTierDeleteComponent),
        canActivate: [PermitMeasurementCategoryTierDeleteGuard],
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
];
