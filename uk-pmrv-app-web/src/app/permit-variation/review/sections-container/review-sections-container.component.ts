import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  first,
  map,
  Observable,
  of,
  switchMap,
  takeUntil,
} from 'rxjs';

import { permitTypeMap, permitTypeMapLowercase } from '@permit-application/shared/utils/permit';
import {
  buildPermitDownloadFilename,
  getPreviewDocumentsInfo,
} from '@permit-application/shared/utils/previewDocuments.utils';

import { DecisionNotification, RequestActionsService, RequestItemsService, RequestsService } from 'pmrv-api';

import { DestroySubject } from '../../../core/services/destroy-subject.service';
import { ReviewGroupDecisionStatus } from '../../../permit-application/review/types/review.permit.type';
import { ReviewSectionsContainerAbstractComponent } from '../../../permit-application/shared/review-sections/review-sections-container-abstract.component';
import { BackLinkService } from '../../../shared/back-link/back-link.service';
import { TaskItemStatus } from '../../../shared/task-list/task-list.interface';
import { PermitVariationStore } from '../../store/permit-variation.store';
import { ReviewGroupStatusPermitVariationPipe } from '../review-group-status-permit-variation.pipe';
import { ReviewGroupStatusPermitVariationRegulatorLedPipe } from '../review-group-status-permit-variation-regulator-led.pipe';

@Component({
  selector: 'app-variation-review-sections-container',
  standalone: false,
  templateUrl: './review-sections-container.component.html',
  providers: [DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewSectionsContainerComponent extends ReviewSectionsContainerAbstractComponent implements OnInit {
  variationDetailsReviewStatus$: Observable<ReviewGroupDecisionStatus | TaskItemStatus> =
    this.store.getVariationDetailsReviewStatus$();

  permitTypeMap = permitTypeMap;
  permitTypeMapLowercase = permitTypeMapLowercase;

  paymentRequestSent: boolean;
  readonly hasAccessRequestPayment$ = new BehaviorSubject<boolean>(false);
  readonly header$ = this.store.pipe(
    map((state) => {
      if (state.isRequestTask) {
        switch (state.requestTaskType) {
          case 'PERMIT_VARIATION_APPLICATION_REVIEW':
            return `${permitTypeMap?.[state.permitType]} permit variation review`;
          case 'PERMIT_VARIATION_WAIT_FOR_AMENDS':
            return `${permitTypeMap?.[state.permitType]} permit variation review`;
          case 'PERMIT_VARIATION_WAIT_FOR_REVIEW':
            return 'Make a change to your permit';
          case 'PERMIT_VARIATION_APPLICATION_PEER_REVIEW':
          case 'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_PEER_REVIEW':
            return `${permitTypeMap?.[state.permitType]} permit variation peer review`;
          case 'PERMIT_VARIATION_WAIT_FOR_PEER_REVIEW':
          case 'PERMIT_VARIATION_REGULATOR_LED_WAIT_FOR_PEER_REVIEW':
            return `${permitTypeMap?.[state.permitType]} permit variation review`;
          case 'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_SUBMIT':
            return `Make a change to the ${permitTypeMapLowercase?.[state.permitType]} permit`;
          default:
            return permitTypeMap?.[state.permitType] + ' permit determination';
        }
      } else {
        return this.store.isVariationRegulatorLedRequest
          ? `Make a change to the ${permitTypeMapLowercase?.[state.permitType]} permit`
          : `${permitTypeMap?.[state.permitType]} permit variation review`;
      }
    }),
  );

  readonly isPermitReviewSectionsVisible$ = this.store.pipe(
    filter(
      (state) =>
        [
          'PERMIT_VARIATION_APPLICATION_REVIEW',
          'PERMIT_VARIATION_APPLICATION_PEER_REVIEW',
          'PERMIT_VARIATION_WAIT_FOR_PEER_REVIEW',
          'PERMIT_VARIATION_WAIT_FOR_AMENDS',
          'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_SUBMIT',
          'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_PEER_REVIEW',
          'PERMIT_VARIATION_REGULATOR_LED_WAIT_FOR_PEER_REVIEW',
        ].includes(state.requestTaskType) ||
        ['PERMIT_VARIATION_APPLICATION_GRANTED', 'PERMIT_VARIATION_APPLICATION_REGULATOR_LED_APPROVED'].includes(
          state.requestActionType,
        ),
    ),
  );

  previewDocumentsViewModel$ = combineLatest([
    this.store,
    this.requestTaskType$,
    this.determinationStatus$,
    this.taskId$,
  ]).pipe(
    map(([state, requestTaskType, determinationStatus, taskId]) => {
      return state.isRequestTask
        ? {
            taskId,
            previewDocuments: getPreviewDocumentsInfo(requestTaskType, determinationStatus, state.permitType),
            decision: {
              operators: [''],
              externalContacts: [],
              signatory:
                requestTaskType === 'PERMIT_VARIATION_APPLICATION_PEER_REVIEW' ||
                requestTaskType === 'PERMIT_VARIATION_REGULATOR_LED_APPLICATION_PEER_REVIEW'
                  ? state.assignee.assigneeUserId
                  : null,
            } as DecisionNotification,
          }
        : null;
    }),
  );

  customDownloadFilename$ = this.store.pipe(
    map((state) => buildPermitDownloadFilename(state.competentAuthority, 'INSTALLATION', state.accountId)),
    distinctUntilChanged(),
  );

  constructor(
    protected readonly store: PermitVariationStore,
    protected readonly destroy$: DestroySubject,
    protected readonly route: ActivatedRoute,
    protected readonly router: Router,
    protected readonly requestItemsService: RequestItemsService,
    protected readonly requestActionsService: RequestActionsService,
    protected readonly backLinkService: BackLinkService,
    private readonly requestsService: RequestsService,
    private title: Title,
  ) {
    super(store, router, route, requestItemsService, requestActionsService, destroy$, backLinkService);
    this.paymentRequestSent = !!this.router.currentNavigation()?.extras.state?.['paymentRequestSent'];
  }

  ngOnInit(): void {
    this.statusResolverPipe = this.store.isVariationRegulatorLedRequest
      ? new ReviewGroupStatusPermitVariationRegulatorLedPipe(this.store)
      : new ReviewGroupStatusPermitVariationPipe(this.store);

    this.header$.pipe(takeUntil(this.destroy$)).subscribe((header) => this.title.setTitle(header));

    this.store
      .pipe(
        first(),
        switchMap((state) =>
          state.isRequestTask && state.requestTaskType === 'PERMIT_VARIATION_APPLICATION_REVIEW'
            ? this.requestsService.hasAccessRequestPayment(state.requestId)
            : of(false),
        ),
      )
      .subscribe((hasAccess) => this.hasAccessRequestPayment$.next(hasAccess));
  }
}
