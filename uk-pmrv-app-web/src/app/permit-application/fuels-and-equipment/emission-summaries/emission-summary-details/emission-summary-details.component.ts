import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap, withLatestFrom } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { emisionSummaryDetailsFormFactory } from './emission-summary-details-form.provider';

@Component({
  selector: 'app-permit-emission-summary-details',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './emission-summary-details.component.html',
  providers: [emisionSummaryDetailsFormFactory],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSummaryDetailsComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  isEditing$ = this.route.paramMap.pipe(map((paramMap) => !!paramMap.get('emissionSummaryIndex')));
  requestTaskType$ = this.store.pipe(map((response) => response.requestTaskType));

  onSubmit(): void {
    const summary = this.form.value;

    if (summary.regulatedActivity === 'excludedRegulatedActivity') {
      summary.excludedRegulatedActivity = true;
      summary.regulatedActivity = undefined;
    }

    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => paramMap.get('emissionSummaryIndex')),
        withLatestFrom(this.store.getTask('emissionSummaries')),
        switchMap(([emissionSummaryIndex, emissionSummaries]) =>
          this.store.postTask(
            'emissionSummaries',
            emissionSummaryIndex
              ? emissionSummaries.map((item, index) => (Number(emissionSummaryIndex) === index ? summary : item))
              : [...emissionSummaries, summary],
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['..'], { relativeTo: this.route }));
  }
}
