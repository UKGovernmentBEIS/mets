import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { DestroySubject } from '../../../../core/services/destroy-subject.service';
import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { reviewRequestTaskTypes } from '../../../shared/utils/permit';
import { emissionPointFormProvider } from './emission-point-details-form.provider';

@Component({
  selector: 'app-permit-emission-point-details',
  imports: [SharedModule, SharedPermitModule],
  template: `
    <app-permit-task returnLink="../../../">
      <div class="govuk-grid-row">
        <div class="govuk-grid-column-three-quarters">
          <app-emission-point-details-template
            (formSubmit)="onSubmit()"
            [form]="form"
            [isEditing]="isEditing$ | async"></app-emission-point-details-template>
        </div>
      </div>
    </app-permit-task>
  `,
  providers: [DestroySubject, emissionPointFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionPointDetailsComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  isEditing$ = this.store
    .getTask('emissionPoints')
    .pipe(map((emissionPoints) => emissionPoints.some((item) => item.id === this.form.get('id').value)));
  requestTaskType$ = this.store.pipe(map((response) => reviewRequestTaskTypes.includes(response.requestTaskType)));

  onSubmit(): void {
    this.store
      .pipe(
        first(),
        switchMap((state) =>
          this.store.postTask(
            'emissionPoints',
            state.permit.emissionPoints.some((point) => point.id === this.form.value.id)
              ? state.permit.emissionPoints.map((point) => (point.id === this.form.value.id ? this.form.value : point))
              : [...state.permit.emissionPoints, this.form.value],
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['..'], { relativeTo: this.route }));
  }
}
