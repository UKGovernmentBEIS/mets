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
import { AbbreviationsSummaryTemplateComponent } from '@shared/components/abbreviations/abbreviations-summary-template.component';
import { AdditionalDocumentsSummaryTemplateComponent } from '@shared/components/additional-documents/additional-documents-summary/documents-summary-template.component';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { PendingButtonDirective } from '@shared/pending-button.directive';

import { ButtonDirective } from 'govuk-components';

import {
  Abbreviations,
  AdditionalDocuments,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  abbreviations: Abbreviations;
  originalAbbreviations: Abbreviations;
  additionalDocuments: AdditionalDocuments;
  originalAdditionalDocuments: AdditionalDocuments;
  additionDocumentsFiles: Array<{ downloadUrl: string; fileName: string }>;
  originalAdditionDocumentsFiles: Array<{ downloadUrl: string; fileName: string }>;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  isSubtaskCompleted: boolean;
}

@Component({
  selector: 'app-permit-additional-information-summary',
  imports: [
    ButtonDirective,
    DecisionContainerComponent,
    PageHeadingComponent,
    PendingButtonDirective,
    PermitTaskComponent,
    AbbreviationsSummaryTemplateComponent,
    AdditionalDocumentsSummaryTemplateComponent,
  ],
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitAdditionalInformationSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  readonly vm: Signal<ViewModel> = computed(() => {
    const {
      isEditable,
      requestTaskType,
      requestActionType,
      permitSectionsCompleted,
      originalPermitContainer: {
        permit: {
          abbreviations: originalAbbreviations = {},
          additionalDocuments: originalAdditionalDocuments = {},
        } = {},
      } = {},
      permit: { abbreviations = {}, additionalDocuments = {} },
    } = this.state();
    const additionDocumentsFiles = this.store?.getDownloadUrlFiles(additionalDocuments?.documents);
    const originalAdditionDocumentsFiles = this.store?.getDownloadUrlFiles(originalAdditionalDocuments?.documents);
    const isSubtaskCompleted =
      permitSectionsCompleted['ADDITIONAL_INFORMATION']?.[0] ||
      permitSectionsCompleted['ADDITIONAL_INFORMATION'] === undefined;

    return {
      notification: this.notification,
      isEditable,
      abbreviations,
      additionalDocuments,
      originalAdditionalDocuments,
      originalAbbreviations,
      additionDocumentsFiles,
      originalAdditionDocumentsFiles,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.groupKey(),
      isSubtaskCompleted,
    };
  });

  onSubmit(): void {
    const { next } = getPermitWizardStep('additional-information', 'summary');

    this.store
      .postTask('ADDITIONAL_INFORMATION', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
