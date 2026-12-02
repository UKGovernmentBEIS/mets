import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { combineLatest, first, map, takeUntil, tap } from 'rxjs';

import { BreadcrumbItem } from '@core/navigation/breadcrumbs';
import { DestroySubject } from '@core/services/destroy-subject.service';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { BreadcrumbService } from '@shared/breadcrumbs/breadcrumb.service';
import { UrlRequestType } from '@shared/types/url-request-type';

import { LinkDirective, NotificationBannerComponent } from 'govuk-components';

import { isVariationRegulatorLedRequestTask, reviewRequestTaskTypes } from '../utils/permit';

@Component({
  selector: 'app-permit-task',
  imports: [NotificationBannerComponent, RouterLink, AsyncPipe, LinkDirective],
  template: `
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-full">
        @if (notification()) {
          <govuk-notification-banner type="success">
            <h1 class="govuk-notification-banner__heading">Details updated</h1>
          </govuk-notification-banner>
        }
        <ng-content></ng-content>
        @if (!breadcrumb() && !reviewGroupTitle() && !reviewGroupUrl()) {
          <a govukLink [routerLink]="returnLink()">
            Return to: {{ !!returnLinkSubtext() ? returnLinkSubtext() : (returnLinkText$ | async) }}
          </a>
        }
      </div>
    </div>
  `,
  providers: [DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitTaskComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroy$ = inject(DestroySubject);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly notification = input<any>();
  readonly breadcrumb = input<BreadcrumbItem[] | true>();
  readonly reviewGroupTitle = input<any>();
  readonly reviewGroupUrl = input<any>();
  readonly returnLink = input('../');
  readonly returnLinkSubtext = input<string>(null);

  private parentLinkText(state: PermitApplicationState) {
    const isReview = reviewRequestTaskTypes.includes(state.requestTaskType);

    switch (state.requestType) {
      case 'PERMIT_VARIATION':
        return state.requestTaskType === 'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_SUBMIT'
          ? 'Make a change to the permit'
          : isReview
            ? 'Variation determination'
            : 'Apply for a permit variation';

      case 'PERMIT_TRANSFER_B':
        return isReview ? 'Transfer determination' : 'Transfer application';

      default:
        switch (state.requestTaskType) {
          case 'PERMIT_ISSUANCE_APPLICATION_AMENDS_SUBMIT':
            return 'Amend your permit application';

          default:
            return isReview ? 'Permit determination' : 'Apply for a permit';
        }
    }
  }

  relatedContentView: boolean;
  returnLinkText$ = this.store.pipe(map((state) => this.parentLinkText(state)));

  ngOnInit(): void {
    this.store
      .pipe(
        first(),
        takeUntil(this.destroy$),
        map((store) => store.userViewRole),
        tap((roleType) => (this.relatedContentView = roleType === 'OPERATOR')),
      )
      .subscribe();

    if (this.breadcrumb()) {
      combineLatest([this.route.paramMap, this.store])
        .pipe(takeUntil(this.destroy$))
        .subscribe(([paramMap, state]) => {
          const requestType: UrlRequestType = this.store.urlRequestType;
          const permitApplicationTaskLink = [`/${requestType}`, paramMap.get('taskId')];
          const permitApplicationActionLink = [`/${requestType}/action`, paramMap.get('actionId')];

          let firstBreadcrumb: { link: string[]; text: string } = {
            link: [],
            text: '',
          };

          let reviewGroupBreadcrumb: Array<any> = [];

          let taskUrlApproach = false; //whether we follow the new task url approach (i.e. tasks/{task_id}/{flow}) or the old one (i.e. permit-application/{task_id}/)

          if (state.isRequestTask) {
            switch (state.requestTaskType) {
              case 'PERMIT_ISSUANCE_APPLICATION_REVIEW':
              case 'PERMIT_ISSUANCE_APPLICATION_PEER_REVIEW':
              case 'PERMIT_ISSUANCE_WAIT_FOR_PEER_REVIEW':
              case 'PERMIT_ISSUANCE_WAIT_FOR_AMENDS':
              case 'PERMIT_VARIATION_APPLICATION_REVIEW':
              case 'PERMIT_VARIATION_APPLICATION_PEER_REVIEW':
              case 'PERMIT_VARIATION_WAIT_FOR_PEER_REVIEW':
              case 'PERMIT_VARIATION_WAIT_FOR_AMENDS':
              case 'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_SUBMIT':
              case 'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_PEER_REVIEW':
              case 'PERMIT_VARIATION_REGULATOR_LED_WAIT_FOR_PEER_REVIEW':
              case 'PERMIT_TRANSFER_B_APPLICATION_REVIEW':
              case 'PERMIT_TRANSFER_B_WAIT_FOR_AMENDS':
              case 'PERMIT_TRANSFER_B_WAIT_FOR_PEER_REVIEW':
                firstBreadcrumb = {
                  link: [...permitApplicationTaskLink, 'review'],
                  text: this.reviewTypeText(),
                };
                if (this.reviewGroupTitle()) {
                  reviewGroupBreadcrumb = [
                    {
                      text: this.reviewGroupTitle(),
                      link: [...firstBreadcrumb.link, this.reviewGroupUrl()],
                    },
                  ];
                }
                break;
              case 'PERMIT_VARIATION_APPLICATION_SUBMIT':
                taskUrlApproach = true;
                firstBreadcrumb = {
                  link: permitApplicationTaskLink,
                  text: 'Apply for a permit variation',
                };
                break;
              case 'PERMIT_TRANSFER_B_APPLICATION_SUBMIT':
                taskUrlApproach = true;
                firstBreadcrumb = {
                  link: permitApplicationTaskLink,
                  text: 'Apply for a permit transfer',
                };
                break;
              case 'PERMIT_TRANSFER_B_APPLICATION_AMENDS_SUBMIT':
                taskUrlApproach = true;
                firstBreadcrumb = {
                  link: permitApplicationTaskLink,
                  text: 'Amend your permit transfer',
                };
                break;

              default:
                firstBreadcrumb = {
                  link: permitApplicationTaskLink,
                  text: 'Apply for a permit',
                };
            }
          } else if (state.requestActionType) {
            switch (state.requestActionType) {
              case 'PERMIT_ISSUANCE_APPLICATION_SUBMITTED':
              case 'PERMIT_VARIATION_APPLICATION_SUBMITTED':
              case 'PERMIT_TRANSFER_B_APPLICATION_SUBMITTED':
                firstBreadcrumb = {
                  link: [`/${requestType}/action`, paramMap.get('actionId')],
                  text: this.store.getApplyForHeader(),
                };
                break;
              case 'PERMIT_ISSUANCE_APPLICATION_GRANTED':
              case 'PERMIT_VARIATION_APPLICATION_GRANTED':
              case 'PERMIT_VARIATION_APPLICATION_REGULATOR_LED_APPROVED':
              case 'PERMIT_TRANSFER_B_APPLICATION_GRANTED':
                firstBreadcrumb.text = this.reviewTypeText();
                if (state.userViewRole === 'REGULATOR') {
                  firstBreadcrumb.link = [...permitApplicationActionLink, 'review'];
                  if (this.reviewGroupTitle()) {
                    reviewGroupBreadcrumb = [
                      {
                        text: this.reviewGroupTitle(),
                        link: [...firstBreadcrumb.link, this.reviewGroupUrl()],
                      },
                    ];
                  }
                } else {
                  firstBreadcrumb.link = permitApplicationActionLink;
                }
                break;
              default:
                firstBreadcrumb = {
                  link: permitApplicationTaskLink,
                  text: 'Apply for a permit',
                };
            }
          }

          const dashboardBreadcrumb: BreadcrumbItem = {
            text: 'Dashboard',
            link: ['/dashboard'],
          };

          this.breadcrumbService.show([
            dashboardBreadcrumb,
            firstBreadcrumb,
            ...(Array.isArray(this.breadcrumb())
              ? (this.breadcrumb() as BreadcrumbItem[]).reduce(
                  (result, item, index) => [
                    ...result,
                    {
                      text: item.text,
                      link: [
                        ...(index === 1
                          ? result[0].link.slice(0, 2)
                          : (result[index - 1]?.link ?? taskUrlApproach)
                            ? permitApplicationTaskLink
                            : firstBreadcrumb.link),
                        ...item.link,
                      ],
                    },
                  ],
                  [] as any,
                )
              : reviewGroupBreadcrumb),
          ]);
        });
    }
  }

  private reviewTypeText(): string {
    switch (this.store.urlRequestType) {
      case 'permit-issuance':
        return 'Permit determination';

      case 'permit-variation':
        return isVariationRegulatorLedRequestTask(this.store.getState().requestTaskType)
          ? 'Make a change to the permit'
          : 'Variation determination';

      case 'permit-transfer':
        return 'Transfer determination';
    }
  }
}
