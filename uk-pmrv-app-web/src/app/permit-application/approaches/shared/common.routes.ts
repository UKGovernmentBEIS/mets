import { PendingRequestGuard } from '@core/guards/pending-request.guard';
import { PermitRoute } from '@permit-application/permit-route.interface';
import { permitApproachTierRedirectResolver } from '@permit-application/shared/utils';

import { PermitApproachCategoryTierWizardStepGuard } from './guards';

const entryStepRoute = {
  resolve: { backlink: permitApproachTierRedirectResolver },
  loadComponent: () => import('./').then((c) => c.PermitApproachCategoryTierEntryStepComponent),
  canActivate: [PermitApproachCategoryTierWizardStepGuard],
  canDeactivate: [PendingRequestGuard],
};

export const getCategoryTierCommonRoutes = (
  pageTitle: string,
  statusKey: string,
  categoryTierStatusKey?: string,
): PermitRoute[] => {
  return [
    statusKey !== 'MEASUREMENT_CO2_Biomass_Fraction'
      ? {
          ...entryStepRoute,
          path: '',
          data: { statusKey, categoryTierStatusKey, pageTitle: `${pageTitle}`, hideBreadcrumb: true },
        }
      : {
          ...entryStepRoute,
          path: 'entry-step',
          data: { statusKey, categoryTierStatusKey, pageTitle: `${pageTitle}`, hideBreadcrumb: true },
        },
    {
      path: 'default-value',
      resolve: { backlink: permitApproachTierRedirectResolver },
      data: {
        statusKey,
        categoryTierStatusKey,
        pageTitle: `${pageTitle} - Default value applied`,
        hideBreadcrumb: true,
      },
      loadComponent: () => import('./').then((c) => c.PermitApproachCategoryTierDefaultValueComponent),
      canActivate: [PermitApproachCategoryTierWizardStepGuard],
      canDeactivate: [PendingRequestGuard],
    },
    {
      path: 'analysis-method-used',
      resolve: { backlink: permitApproachTierRedirectResolver },
      data: {
        statusKey,
        categoryTierStatusKey,
        pageTitle: `${pageTitle} - Using an analysis method?`,
        hideBreadcrumb: true,
      },
      loadComponent: () => import('./').then((c) => c.PermitApproachCategoryTierAnalysisMethodUsedComponent),
      canActivate: [PermitApproachCategoryTierWizardStepGuard],
      canDeactivate: [PendingRequestGuard],
    },
    {
      path: 'help',
      data: { statusKey, categoryTierStatusKey, pageTitle: `${pageTitle} - Help`, hideBreadcrumb: true },
      loadComponent: () => import('./').then((c) => c.PermitApproachCategoryTierSubtaskHelpComponent),
    },
  ];
};
