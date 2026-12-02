import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { EmissionSource } from 'pmrv-api';

import { DestroySubject } from '../../../../core/services/destroy-subject.service';
import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { emisionSourcesAddFormFactory } from './emission-source-details-form.provider';

@Component({
  selector: 'app-permit-emission-source-details',
  imports: [SharedModule, SharedPermitModule],
  template: `
    <app-permit-task returnLink="../../../">
      <div class="govuk-grid-row">
        <div class="govuk-grid-column-three-quarters">
          <app-emission-source-details-template
            (formSubmit)="onSubmit()"
            [form]="form"
            [isEditing]="isEditing$ | async"
            caption="Fuels and equipment inventory"></app-emission-source-details-template>
        </div>
      </div>
    </app-permit-task>
  `,
  providers: [emisionSourcesAddFormFactory, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSourceDetailsComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  isEditing$ = this.store
    .getTask('emissionSources')
    .pipe(map((emissionSources) => emissionSources.some((item) => item.id === this.form.get('id').value)));

  onSubmit(): void {
    this.store
      .findTask<EmissionSource[]>('emissionSources')
      .pipe(
        first(),
        switchMap((sources) =>
          this.store.postTask(
            'emissionSources',
            sources.some((item) => item.id === this.form.value.id)
              ? sources.map((item) => (item.id === this.form.value.id ? this.form.value : item))
              : [...sources, this.form.value],
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['..'], { relativeTo: this.route }));
  }
}
