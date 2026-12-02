import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils/permit';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SourceStreamDetailsTemplateComponent } from '@shared/components/source-streams/source-stream-details/source-streams-details-template.component';
import { typeOptions } from '@shared/components/source-streams/source-stream-options';
import { SharedModule } from '@shared/shared.module';

import { SourceStream } from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { sourceStreamFormProvider } from './source-stream-form.provider';

@Component({
  selector: 'app-permit-source-stream-details',
  imports: [SharedModule, SharedPermitModule, SourceStreamDetailsTemplateComponent],
  template: `
    <app-permit-task returnLink="../../../">
      <div class="govuk-grid-row">
        <div class="govuk-grid-column-three-quarters">
          <app-source-streams-details-template
            (formSubmit)="onSubmit()"
            [form]="form"
            [isEditing]="isEditing$ | async"></app-source-streams-details-template>
        </div>
      </div>
    </app-permit-task>
  `,
  providers: [sourceStreamFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitSourceStreamDetailsComponent {
  isEditing$ = this.store
    .getTask('sourceStreams')
    .pipe(map((sourceStreams) => sourceStreams.some((item) => item.id === this.form.get('id').value)));

  typeOptions = typeOptions;
  index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));

  requestTaskType$ = this.store.pipe(map((response) => reviewRequestTaskTypes.includes(response.requestTaskType)));

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  onSubmit(): void {
    this.store
      .findTask<SourceStream[]>('sourceStreams')
      .pipe(
        first(),
        switchMap((sourceStreams) =>
          this.store.postTask(
            'sourceStreams',
            sourceStreams.some((item) => item.id === this.form.value.id)
              ? sourceStreams.map((item) => (item.id === this.form.value.id ? this.form.value : item))
              : [...sourceStreams, this.form.value],
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['..'], { relativeTo: this.route }));
  }
}
