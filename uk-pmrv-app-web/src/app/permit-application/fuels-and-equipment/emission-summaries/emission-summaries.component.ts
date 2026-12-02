import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { BehaviorSubject, combineLatest, first, map, switchMap, tap } from 'rxjs';

import { PermitEmissionSummariesTableComponent } from '@permit-application/shared/emission-summaries-table/emission-summaries-table.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { emisionSummariesFormFactory } from './emission-summaries-form.provider';

@Component({
  selector: 'app-permit-emission-summaries',
  imports: [SharedModule, SharedPermitModule, RouterLink, PermitEmissionSummariesTableComponent],
  templateUrl: './emission-summaries.component.html',
  styleUrl: './emission-summaries.component.scss',
  providers: [emisionSummariesFormFactory],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSummariesComponent implements PendingRequest {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  displayErrorSummary$ = new BehaviorSubject(false);
  isSummaryDisplayed$ = combineLatest([this.displayErrorSummary$, this.store]).pipe(
    tap(() => this.form.updateValueAndValidity()),
    map(
      ([displaySummary, state]) =>
        displaySummary ||
        this.form.errors?.sourceStreamNotExist ||
        this.form.errors?.emissionSourceNotExist ||
        this.form.errors?.emissionPointNotExist ||
        this.form.errors?.regulatedActivityNotExist ||
        (state.permitSectionsCompleted?.emissionSummaries?.[0] &&
          (this.form.errors?.emissionPointsNotUsed ||
            this.form.errors?.emissionSourcesNotUsed ||
            this.form.errors?.sourceStreamsNotUsed ||
            this.form.errors?.regulatedActivitiesNotUsed)),
    ),
  );

  onSubmit(): void {
    if (!this.form.valid) {
      this.displayErrorSummary$.next(true);
      return;
    }

    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.postStatus('emissionSummaries', true, data.permitTask)),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
