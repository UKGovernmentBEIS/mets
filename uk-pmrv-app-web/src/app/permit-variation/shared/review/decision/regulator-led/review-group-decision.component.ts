import { ChangeDetectionStrategy, Component, ElementRef, inject, input, signal, ViewChild } from '@angular/core';
import { FormArray, UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { BehaviorSubject, map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { DestroySubject } from '@core/services/destroy-subject.service';
import { addNewMmpSectionsForReview, resolveReviewGroupStatus } from '@permit-application/review/utils/review';
import { nonLinearTasks } from '@permit-application/shared/utils';

import {
  PermitAcceptedVariationDecisionDetails,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
} from 'pmrv-api';

import { PermitVariationStore } from '../../../../store/permit-variation.store';
import { AboutVariationGroupKey } from '../../../../variation-types';
import { createAnotherVariationScheduleItem } from '../review-group-decision-form-utils';
import { REVIEW_GROUP_DECISION_FORM, reviewGroupDecisionFormProvider } from './review-group-decision-form.provider';

@Component({
  selector: 'app-variation-regulator-led-review-group-decision',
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
export class ReviewGroupDecisionComponent implements PendingRequest {
  readonly groupKey = input.required<
    PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'] | AboutVariationGroupKey
  >();
  readonly canEdit = input(true);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(PermitVariationStore);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(REVIEW_GROUP_DECISION_FORM);

  @ViewChild('conditionalHeader') header: ElementRef;

  get variationScheduleItems(): FormArray {
    return this.form.get('variationScheduleItems') as FormArray;
  }

  isErrorSummaryDisplayed$ = new BehaviorSubject<boolean>(false);

  isEditable$ = this.store.pipe(map((state) => state.isEditable));
  isOnEditState = signal(false);
  isOnEditByDefaultState$ = this.store.pipe(
    map((state) => {
      const decision = (
        this.groupKey() === 'ABOUT_VARIATION'
          ? state.permitVariationDetailsReviewDecision
          : addNewMmpSectionsForReview(state, this.groupKey() as any).reviewGroupDecisions
      ) as PermitAcceptedVariationDecisionDetails;

      return (
        (!decision?.notes && (!decision?.variationScheduleItems || decision?.variationScheduleItems?.length === 0)) ||
        !(
          state.reviewSectionsCompleted[this.groupKey()] ??
          (addNewMmpSectionsForReview(state, this.groupKey() as any).reviewSectionsCompleted &&
            ['accepted', 'rejected', 'needs review'].includes(resolveReviewGroupStatus(state, this.groupKey() as any)))
        )
      );
    }),
  );

  onSubmit(): void {
    if (this.form.valid) {
      const notes = this.form.controls.notes.value;
      const variationScheduleItems = this.form.controls.variationScheduleItems.value.map(
        (variationScheduleItem: any) => variationScheduleItem.item,
      );
      const isNonLinearTask = nonLinearTasks.includes(this.groupKey());

      if (this.groupKey() === 'ABOUT_VARIATION') {
        this.store
          .postReviewGroupDecisionAboutVariationRegulatorLed({
            notes,
            variationScheduleItems,
          })
          .pipe(this.pendingRequest.trackRequest())
          .subscribe(() => {
            this.postSaveActions();
            this.router.navigate([isNonLinearTask ? '../' : '../../'], { relativeTo: this.route });
          });
      } else {
        this.store
          .postReviewGroupDecisionVariationRegulatorLed(
            this.groupKey() as PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'],
            {
              notes,
              variationScheduleItems,
            },
          )
          .pipe(this.pendingRequest.trackRequest())
          .subscribe(() => {
            this.postSaveActions();
            this.router.navigate([isNonLinearTask ? '../' : '../../'], { relativeTo: this.route });
          });
      }
    } else {
      this.isErrorSummaryDisplayed$.next(true);
    }
  }

  addOtherVariationScheduleItem(): void {
    this.variationScheduleItems.push(createAnotherVariationScheduleItem(null));
  }

  private postSaveActions() {
    this.isOnEditState.set(false);
  }

  changeEditState(event?: KeyboardEvent) {
    if (!event || event?.key === 'Enter') {
      this.isOnEditState.set(true);
    }
  }
}
