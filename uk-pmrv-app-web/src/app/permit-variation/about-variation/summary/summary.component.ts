import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import {
  getPermitWizardStep,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { SharedModule } from '@shared/shared.module';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload, PermitVariationDetails } from 'pmrv-api';

import { PermitVariationStore } from '../../store/permit-variation.store';
import { PermitVariationAboutSummaryDetailsComponent } from './summary-details.component';

interface ViewModel {
  notificationBanner: boolean;
  isEditable: boolean;
  permitVariationDetails: PermitVariationDetails;
  permitVariationDetailsCompleted: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}

@Component({
  selector: 'app-permit-variation-about-variation-summary',
  imports: [SharedModule, PermitTaskComponent, PermitVariationAboutSummaryDetailsComponent, DecisionContainerComponent],
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitVariationAboutSummaryComponent {
  readonly store = inject(PermitVariationStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly state = toSignal(this.store.pipe());
  private readonly notificationBanner = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  vm: Signal<ViewModel> = computed(() => {
    const { permitVariationDetails, permitVariationDetailsCompleted, isEditable, requestTaskType, requestActionType } =
      this.state();
    const notificationBanner = this.notificationBanner;
    const isReviewTask =
      reviewRequestTaskTypes.includes(requestTaskType) || reviewRequestActionTypes.includes(requestActionType);

    return {
      notificationBanner,
      isEditable,
      permitVariationDetails,
      permitVariationDetailsCompleted,
      isReviewTask,
      groupKey: this.groupKey(),
    };
  });

  confirm(): void {
    const { next } = getPermitWizardStep('about-variation', 'summary', this.changing);

    this.store
      .postVariationDetails(this.state().permitVariationDetails, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
