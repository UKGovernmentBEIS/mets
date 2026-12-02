import { Routes } from '@angular/router';

import { PendingRequestGuard } from '@core/guards/pending-request.guard';
import { fallbackCategoryResolver } from '@permit-application/shared/utils';

import { CategoryComponent } from './category-tier/category/category.component';
import { CategorySummaryComponent } from './category-tier/category/summary/category-summary.component';
import { CategorySummaryGuard } from './category-tier/category/summary/category-summary.guard';
import { CategoryTierGuard } from './category-tier/category-tier.guard';
import { DeleteComponent } from './category-tier/delete/delete.component';
import { DeleteGuard } from './category-tier/delete/delete.guard';
import { DescriptionComponent } from './description/description.component';
import { FallbackComponent } from './fallback.component';
import { UncertaintyComponent } from './uncertainty/uncertainty.component';

export const PERMIT_FALLBACK_ROUTES: Routes = [
  {
    path: '',
    data: { pageTitle: 'Monitoring approaches - Fallback approach', hideBreadcrumb: true, backlink: '../' },
    component: FallbackComponent,
  },
  {
    path: 'category-tier/:index',
    data: {
      taskKey: 'monitoringApproaches.FALLBACK.sourceStreamCategoryAppliedTiers',
    },
    children: [
      {
        path: 'delete',
        data: { pageTitle: 'Delete source stream category', backlink: '../category/summary', hideBreadcrumb: true },
        component: DeleteComponent,
        canActivate: [DeleteGuard],
        canDeactivate: [PendingRequestGuard],
      },
      {
        path: 'category',
        children: [
          {
            path: '',
            resolve: { backlink: fallbackCategoryResolver },
            data: {
              pageTitle: 'Fall-back source stream category',
              hideBreadcrumb: true,
            },
            component: CategoryComponent,
            canActivate: [CategoryTierGuard],
            canDeactivate: [PendingRequestGuard],
          },
          {
            path: 'summary',
            data: {
              pageTitle: 'Fall-back source stream category summary',
              backlink: '../../../../',
              hideBreadcrumb: true,
            },
            component: CategorySummaryComponent,
            canActivate: [CategorySummaryGuard],
          },
        ],
      },
    ],
  },
  {
    path: 'description',
    data: { taskKey: 'monitoringApproaches.FALLBACK', statusKey: 'FALLBACK_Description' },
    children: [
      {
        path: '',
        data: {
          pageTitle: 'Monitoring approaches - Fallback approach description and justification',
          hideBreadcrumb: true,
          backlink: '../',
        },
        component: DescriptionComponent,
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
  {
    path: 'uncertainty',
    data: { taskKey: 'monitoringApproaches.FALLBACK.annualUncertaintyAnalysis', statusKey: 'FALLBACK_Uncertainty' },
    children: [
      {
        path: '',
        data: {
          pageTitle: 'Monitoring approaches - Fallback approach annual uncertainty analysis',
          backlink: '../',
          hideBreadcrumb: true,
        },
        component: UncertaintyComponent,
        canDeactivate: [PendingRequestGuard],
      },
    ],
  },
];
