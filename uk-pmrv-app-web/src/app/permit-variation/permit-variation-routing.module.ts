import { inject, NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { permitInstallationBacklinkResolver } from '@permit-application/shared/utils';
import { ItemActionTypePipe } from '@shared/pipes/item-action-type.pipe';
import { TaskTypeToBreadcrumbPipe } from '@shared/pipes/task-type-to-breadcrumb.pipe';
import { TaskGuard } from '@tasks/task.guard';

import { PendingRequestGuard } from '../core/guards/pending-request.guard';
import { PermitRoute } from '../permit-application/permit-route.interface';
import { DeterminationComponent } from '../permit-application/review/determination/determination.component';
import { DeterminationGuard } from '../permit-application/review/determination/determination.guard';
import { AboutVariationGuard } from './about-variation/about-variation.guard';
import { ChangesGuard } from './about-variation/changes/changes.guard';
import { SummaryGuard as PermitVariationDetailsSummaryGuard } from './about-variation/summary/summary.guard';
import { PermitVariationActionGuard } from './permit-variation-action.guard';
import { PermitVariationTaskGuard } from './permit-variation-task.guard';
import { DecisionSummaryComponent } from './review/decision-summary/decision-summary.component';
import { LogChangesComponent } from './review/determination/log-changes/log-changes.component';
import { LogChangesGuard } from './review/determination/log-changes/log-changes.guard';
import { ReasonTemplateComponent } from './review/determination/reason-template/reason-template.component';
import { ReasonTemplateGuard } from './review/determination/reason-template/reason-template.guard';
import { DetailsComponent as RequestPaymentDetailsComponent } from './review/request-payment/details/details.component';
import { RequestPaymentComponent } from './review/request-payment/request-payment.component';
import { RequestPaymentGuard } from './review/request-payment/request-payment.guard';
import { ReviewSectionsContainerComponent } from './review/sections-container/review-sections-container.component';
import { SectionsContainerComponent } from './sections-container/sections-container.component';
import { PermitVariationStore } from './store/permit-variation.store';

const routes: PermitRoute[] = [
  {
    path: ':taskId',
    children: [
      {
        path: 'review',
        data: { breadcrumb: 'Variation determination' },
        children: [
          {
            path: '',
            component: ReviewSectionsContainerComponent,
          },
          {
            path: 'about-variation',
            children: [
              {
                path: '',
                resolve: { backlink: permitInstallationBacklinkResolver },
                data: { pageTitle: 'About variation - Describe the details', hideBreadcrumb: true },
                loadComponent: () => import('./about-variation').then((c) => c.PermitVariationAboutVariationComponent),
                canActivate: [AboutVariationGuard],
                canDeactivate: [PendingRequestGuard],
              },
              {
                path: 'changes',
                resolve: { backlink: permitInstallationBacklinkResolver },
                data: { pageTitle: 'About variation - What type of changes are you making?', hideBreadcrumb: true },
                loadComponent: () => import('./about-variation').then((c) => c.PermitVariationChangesComponent),
                canActivate: [ChangesGuard],
                canDeactivate: [PendingRequestGuard],
              },
              {
                path: 'summary',
                resolve: { backlink: permitInstallationBacklinkResolver },
                data: { pageTitle: 'About variation - Summary', groupKey: 'ABOUT_VARIATION', hideBreadcrumb: true },
                canActivate: [PermitVariationDetailsSummaryGuard],
                loadComponent: () => import('./about-variation').then((c) => c.PermitVariationAboutSummaryComponent),
              },
            ],
          },
          {
            path: 'determination',
            data: { statusKey: 'determination' },
            children: [
              {
                path: '',
                data: { pageTitle: 'Overall decision', hideBreadcrumb: true, backlink: '../' },
                component: DeterminationComponent,
                canActivate: [DeterminationGuard],
                canDeactivate: [PendingRequestGuard],
              },
              {
                path: 'log-changes',
                data: {
                  pageTitle: 'Overall decision variation log changes',
                  hideBreadcrumb: true,
                  backlink: '../reason-template',
                },
                component: LogChangesComponent,
                canActivate: [LogChangesGuard],
                canDeactivate: [PendingRequestGuard],
              },
              {
                path: 'reason-template',
                data: {
                  pageTitle: 'Overall decision variation reason template',
                  hideBreadcrumb: true,
                  backlink: '../activation-date',
                },
                component: ReasonTemplateComponent,
                canActivate: [ReasonTemplateGuard],
                canDeactivate: [PendingRequestGuard],
              },
            ],
          },
          {
            path: 'change-assignee',
            canActivate: [TaskGuard],
            loadChildren: () =>
              import('../change-task-assignee/change-task-assignee.module').then((m) => m.ChangeTaskAssigneeModule),
          },
          {
            path: 'cancel',
            loadChildren: () => import('../cancel-task/cancel-task.module').then((m) => m.CancelTaskModule),
          },
          {
            path: 'request-payment',
            data: { pageTitle: 'Request payment for permit variation', backlink: '..', hideBreadcrumb: true },
            component: RequestPaymentComponent,
            canActivate: [RequestPaymentGuard],
            canDeactivate: [PendingRequestGuard],
          },
        ],
      },
      {
        path: '',
        resolve: { type: () => inject(PermitVariationStore).getState().requestTaskType },
        children: [
          {
            path: '',
            data: {
              breadcrumb: {
                resolveText: ({ type }) => new TaskTypeToBreadcrumbPipe().transform(type),
              },
            },
            component: SectionsContainerComponent,
          },
          {
            path: 'about-variation',
            children: [
              {
                path: '',
                resolve: { backlink: permitInstallationBacklinkResolver },
                data: { pageTitle: 'About variation - Describe the details', hideBreadcrumb: true },
                loadComponent: () => import('./about-variation').then((c) => c.PermitVariationAboutVariationComponent),
                canActivate: [AboutVariationGuard],
                canDeactivate: [PendingRequestGuard],
              },
              {
                path: 'changes',
                resolve: { backlink: permitInstallationBacklinkResolver },
                data: { pageTitle: 'About variation - What type of changes are you making?', hideBreadcrumb: true },
                loadComponent: () => import('./about-variation').then((c) => c.PermitVariationChangesComponent),
                canActivate: [ChangesGuard],
                canDeactivate: [PendingRequestGuard],
              },
              {
                path: 'summary',
                resolve: { backlink: permitInstallationBacklinkResolver },
                data: { pageTitle: 'About variation - Summary', hideBreadcrumb: true },
                canActivate: [PermitVariationDetailsSummaryGuard],
                loadComponent: () => import('./about-variation').then((c) => c.PermitVariationAboutSummaryComponent),
              },
            ],
          },
          {
            path: '',
            loadChildren: () =>
              import('../permit-application/permit-application.module').then((m) => m.PermitApplicationModule),
          },
          {
            path: 'submit',
            data: { pageTitle: 'About variation - Summary', backlink: '../', hideBreadcrumb: true },
            loadComponent: () => import('./submit/submit.component').then((c) => c.PermitVariationSubmitComponent),
          },
          {
            path: 'cancel',
            loadChildren: () => import('../cancel-task/cancel-task.module').then((m) => m.CancelTaskModule),
          },
          {
            path: 'change-assignee',
            loadChildren: () =>
              import('../change-task-assignee/change-task-assignee.module').then((m) => m.ChangeTaskAssigneeModule),
          },
        ],
      },
    ],
    canActivate: [PermitVariationTaskGuard],
    canDeactivate: [PermitVariationTaskGuard],
  },

  {
    path: 'action/:actionId',
    data: { breadcrumb: { resolveText: ({ type }) => new ItemActionTypePipe().transform(type) } },
    resolve: { type: () => inject(PermitVariationStore).getState().requestActionType },
    children: [
      {
        path: '',
        component: SectionsContainerComponent,
      },
      {
        path: 'about-variation',
        children: [
          {
            path: 'summary',
            data: { pageTitle: 'About variation - Summary' },
            canActivate: [PermitVariationDetailsSummaryGuard],
            loadComponent: () => import('./about-variation').then((c) => c.PermitVariationAboutSummaryComponent),
          },
        ],
      },
      {
        path: 'review',
        children: [
          {
            path: '',
            data: { pageTitle: 'Permit determination' },
            component: ReviewSectionsContainerComponent,
          },
          {
            path: 'about-variation',
            data: { pageTitle: 'About the variation', groupKey: 'ABOUT_VARIATION' },
            loadComponent: () => import('./about-variation').then((c) => c.PermitVariationAboutSummaryComponent),
          },
          {
            path: 'decision-summary',
            data: { pageTitle: 'Permit Variation Decision Summary' },
            component: DecisionSummaryComponent,
          },
          {
            path: 'request-payment',
            data: { pageTitle: 'Request payment for permit variation', breadcrumb: 'Review permit variation' },
            component: RequestPaymentDetailsComponent,
          },
        ],
      },
      {
        path: '',
        loadChildren: () =>
          import('../permit-application/permit-application.module').then((m) => m.PermitApplicationModule),
      },
    ],
    canActivate: [PermitVariationActionGuard],
    canDeactivate: [PermitVariationActionGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PermitVariationRoutingModule {}
