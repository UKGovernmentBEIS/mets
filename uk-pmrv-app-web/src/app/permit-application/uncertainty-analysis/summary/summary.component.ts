/* eslint-disable @angular-eslint/component-max-inline-declarations */
import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import {
  getPermitWizardStep,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { PendingButtonDirective } from '@shared/pending-button.directive';

import { ButtonDirective } from 'govuk-components';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload, UncertaintyAnalysis } from 'pmrv-api';

import { SummaryDetailsComponent } from './summary-details.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  data: UncertaintyAnalysis;
  originalData: UncertaintyAnalysis;
  files: Array<{ downloadUrl: string; fileName: string }>;
  originalFiles: Array<{ downloadUrl: string; fileName: string }>;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  isSubtaskCompleted: boolean;
}
@Component({
  selector: 'app-permit-uncertainty-summary',
  imports: [
    ButtonDirective,
    DecisionContainerComponent,
    PageHeadingComponent,
    PendingButtonDirective,
    PermitTaskComponent,
    SummaryDetailsComponent,
  ],
  template: `
    @let vm = this.vm();

    <app-permit-task returnLink="../../" [notification]="vm.notification">
      <app-page-heading>Uncertainty analysis</app-page-heading>
      <app-uncertainty-analysis-summary-details
        [isEditable]="vm.isEditable"
        [data]="vm.data"
        [originalData]="vm.originalData"
        [files]="vm.files"
        [originalFiles]="vm.originalFiles"></app-uncertainty-analysis-summary-details>

      @if (vm.isReviewTask) {
        <app-review-group-decision-container
          [canEdit]="vm.isEditable"
          [groupKey]="vm.groupKey"></app-review-group-decision-container>
      } @else {
        @if (!vm.isSubtaskCompleted && vm.isEditable) {
          <div class="govuk-button-group">
            <button govukButton appPendingButton type="button" (click)="onSubmit()">Confirm and complete</button>
          </div>
        }
      }
    </app-permit-task>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitUncertaintySummaryComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly authStore = inject(AuthStore);

  private readonly state = toSignal(this.store.pipe());
  private readonly data: Signal<UncertaintyAnalysis> = toSignal(this.store.findTask('uncertaintyAnalysis'));
  private readonly originalData: Signal<UncertaintyAnalysis> = toSignal(
    this.store.findOriginalTask('uncertaintyAnalysis'),
  );
  readonly notification = this.router.currentNavigation()?.extras?.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  readonly vm: Signal<ViewModel> = computed(() => {
    const data = this.data();
    const originalData = this.originalData();
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted, permit, originalPermitContainer } =
      this.state();
    const files = this.store?.getDownloadUrlFiles(permit.uncertaintyAnalysis?.attachments);
    const originalFiles = this.store?.getDownloadUrlFiles(
      originalPermitContainer?.permit?.uncertaintyAnalysis?.attachments,
    );
    const isSubtaskCompleted =
      permitSectionsCompleted['UNCERTAINTY_ANALYSIS']?.[0] ||
      permitSectionsCompleted['UNCERTAINTY_ANALYSIS'] === undefined;

    return {
      notification: this.notification,
      isEditable,
      data,
      originalData,
      files,
      originalFiles,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.groupKey(),
      isSubtaskCompleted,
    };
  });

  onSubmit(): void {
    const { next } = getPermitWizardStep('uncertainty-analysis', 'summary');

    this.store
      .postTask('UNCERTAINTY_ANALYSIS', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
