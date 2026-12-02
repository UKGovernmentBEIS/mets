import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { filter, map, Observable } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import {
  getPermitWizardStep,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import { ConfidentialityStatement, PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import { DestroySubject } from '../../../core/services/destroy-subject.service';
import { PermitConfidentialityStatementSummaryTemplateComponent } from '../confidentiality-statement-summary-template/confidentiality-statement-summary-template.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  data: ConfidentialityStatement;
  originalData: ConfidentialityStatement;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  isSubtaskCompleted: boolean;
}

@Component({
  selector: 'app-confidentiality-statement-summary',
  imports: [
    SharedPermitModule,
    SharedModule,
    DecisionContainerComponent,
    PermitConfidentialityStatementSummaryTemplateComponent,
  ],
  templateUrl: './confidentiality-statement-summary.component.html',
  providers: [DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfidentialityStatementSummaryComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly authStore = inject(AuthStore);

  private readonly state = toSignal(this.store.pipe());
  private readonly data: Signal<ConfidentialityStatement> = toSignal(this.store.findTask('confidentialityStatement'));
  private readonly originalData: Signal<ConfidentialityStatement> = toSignal(
    this.store.findOriginalTask('confidentialityStatement'),
  );
  readonly notification = this.router.currentNavigation()?.extras?.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  hasConfidentialSections$: Observable<boolean> = this.store.getTask('confidentialityStatement').pipe(
    filter((item) => !!item),
    map((item) => !!item.exist),
  );

  readonly vm: Signal<ViewModel> = computed(() => {
    const data = this.data();
    const originalData = this.originalData();
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted } = this.state();

    const isSubtaskCompleted =
      permitSectionsCompleted['CONFIDENTIALITY_STATEMENT']?.[0] ||
      permitSectionsCompleted['CONFIDENTIALITY_STATEMENT'] === undefined;

    return {
      notification: this.notification,
      isEditable,
      data,
      originalData,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.groupKey(),
      isSubtaskCompleted,
    };
  });

  onSubmit(): void {
    const { next } = getPermitWizardStep('confidentiality-statement', 'summary');

    this.store
      .postTask('CONFIDENTIALITY_STATEMENT', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
