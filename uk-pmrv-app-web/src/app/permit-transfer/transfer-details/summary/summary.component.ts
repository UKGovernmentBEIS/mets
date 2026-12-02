import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import { map, Observable } from 'rxjs';

import { ReviewGroupDecisionStatus } from '@permit-application/review/types/review.permit.type';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils';

import {
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  PermitTransferDetails,
  PermitTransferDetailsConfirmation,
} from 'pmrv-api';

import { PermitTransferStore } from '../../store/permit-transfer.store';

interface ViewModel {
  isEditable: boolean;
  permitTransferDetails: PermitTransferDetails;
  files: Array<{ downloadUrl: string; fileName: string }>;
  permitTransferDetailsConfirmation: PermitTransferDetailsConfirmation;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}

@Component({
  selector: 'app-transfer-details-summary',
  standalone: false,
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferDetailsConfirmationSummaryComponent {
  private readonly store = inject(PermitTransferStore);
  private readonly route = inject(ActivatedRoute);
  private readonly state = toSignal(this.store.pipe());
  private readonly isEditable = toSignal(this.store.isPermitTypeEditable());
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  confirmTransferDetailsReviewStatus$: Observable<ReviewGroupDecisionStatus> =
    this.store.getConfirmTransferDetailsReviewStatus$() as Observable<ReviewGroupDecisionStatus>;
  permitTransferDetailsConfirmationDecision$ = this.store.pipe(
    map((state) => state.permitTransferDetailsConfirmationDecision),
  );

  vm: Signal<ViewModel> = computed(() => {
    const { permitTransferDetails, permitTransferDetailsConfirmation, requestTaskType } = this.state();
    return {
      isEditable: this.isEditable(),
      permitTransferDetails,
      files: this.store.getDownloadUrlFiles(permitTransferDetails.reasonAttachments),
      permitTransferDetailsConfirmation,
      isReviewTask: reviewRequestTaskTypes.includes(requestTaskType),
      groupKey: this.groupKey(),
    };
  });
}
