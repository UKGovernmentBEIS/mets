import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  Inject,
  Input,
  input,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormArray, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { BehaviorSubject, map, Observable, startWith } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { DestroySubject } from '@core/services/destroy-subject.service';
import { addNewMmpSectionsForReview, resolveReviewGroupStatus } from '@permit-application/review/utils/review';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { RequestTaskFileService } from '@shared/services/request-task-file-service/request-task-file.service';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import { REVIEW_GROUP_DECISION_FORM, reviewGroupDecisionFormProvider } from './review-group-decision-form.provider';
import { createAnotherRequiredChange } from './review-group-decision-form-utils';

@Component({
  selector: 'app-review-group-decision',
  standalone: false,
  templateUrl: './review-group-decision.component.html',
  styles: `
    a {
      color: var(--govuk-link-colour, #1a65a6);
      cursor: pointer;
    }
  `,
  providers: [DestroySubject, reviewGroupDecisionFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewGroupDecisionComponent implements OnInit, PendingRequest {
  readonly groupKey = input<PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group']>();
  readonly reviewGroupDecision = input<{ [key: string]: any }>();
  readonly canEdit = input(true);
  readonly navigatePath = input('../../');

  @Input() reviewGroupStatus$ = this.store.pipe(map((state) => resolveReviewGroupStatus(state, this.groupKey())));
  // TODO permit: after permit redesign this property must be removed and change all inputs to signal inputs
  @ViewChild('conditionalHeader') header: ElementRef;

  get requiredChanges(): FormArray {
    return this.form.get('requiredChanges') as FormArray;
  }

  readonly newReviewGroupDecision = computed(() => {
    return addNewMmpSectionsForReview(this.store.getState(), this.groupKey() as any).reviewGroupDecisions;
  });
  isSummaryDisplayed$ = new BehaviorSubject<boolean>(false);
  uploadedFiles = [];

  isEditable$ = this.store.pipe(map((state) => state.isEditable));
  isOnEditState = signal(false);
  isOnEditByDefaultState$: Observable<boolean>;
  hideAmends: boolean;

  constructor(
    @Inject(REVIEW_GROUP_DECISION_FORM) readonly form: UntypedFormGroup,
    readonly pendingRequest: PendingRequestService,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly requestTaskFileService: RequestTaskFileService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.hideAmends = this.store.amendsIsNotNeeded(this.groupKey());

    this.isOnEditByDefaultState$ = this.reviewGroupStatus$.pipe(
      map((reviewGroupStatus) => ['undecided', 'needs review'].includes(reviewGroupStatus)),
    );

    this.updateUploadedFiles();
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.store
        .postReview(
          this.constructReviewDecision(),
          this.groupKey(),
          this.form.controls.requiredChanges.value.map((requiredChange) => requiredChange.files).flat(),
        )
        .pipe(this.pendingRequest.trackRequest())
        .subscribe(() => this.router.navigate([this.navigatePath()], { relativeTo: this.route }));
    } else {
      this.isSummaryDisplayed$.next(true);
    }
  }

  private constructReviewDecision(): any {
    return {
      type: this.form.controls.decision.value,
      details: {
        notes: this.form.controls.notes.value,
        ...(this.form.controls.decision.value === 'OPERATOR_AMENDS_NEEDED'
          ? {
              requiredChanges: this.form.controls.requiredChanges.value.map((requiredChange) => ({
                reason: requiredChange.reason,
                files: requiredChange.files.map((file) => file.uuid),
              })),
            }
          : {}),
      },
    };
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }

  addOtherRequiredChange(): void {
    this.requiredChanges.push(createAnotherRequiredChange(this.store, this.requestTaskFileService, null));

    this.updateUploadedFiles();
  }

  updateUploadedFiles() {
    this.uploadedFiles = this.form.get('requiredChanges')['controls'].map((requiredChange) =>
      requiredChange.get('files').valueChanges.pipe(
        startWith(requiredChange.get('files').value),
        map((value: []) => value?.length > 0),
      ),
    );
  }

  changeEditState(event?: KeyboardEvent) {
    if (!event || event?.key === 'Enter') {
      this.isOnEditState.set(true);
    }
  }
}
