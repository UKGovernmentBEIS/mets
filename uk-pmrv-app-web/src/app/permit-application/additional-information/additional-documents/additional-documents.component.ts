/* eslint-disable @angular-eslint/component-max-inline-declarations */
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { additionalDocumentsFormFactory } from './additional-documents-form.provider';

@Component({
  selector: 'app-permit-additional-documents',
  imports: [SharedModule, PermitTaskComponent],
  template: `
    <app-permit-task returnLink="../../">
      <app-additional-documents-shared
        caption="Abbreviations and additional documents"
        submitText="Continue"
        [form]="form"
        [isEditable]="store.isEditable$ | async"
        (formSubmit)="onSubmit()"
        [downloadUrl]="getDownloadUrl()"></app-additional-documents-shared>
    </app-permit-task>
  `,
  providers: [additionalDocumentsFormFactory],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitAdditionalDocumentsComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly pendingRequest = inject(PendingRequestService);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  onSubmit(): void {
    const { next } = getPermitWizardStep('additional-information', 'additional-documents', this.changing);
    const isWizardCompleted = this.store.isWizardCompleted('ADDITIONAL_INFORMATION');

    this.store
      .postTask(
        'additionalDocuments',
        {
          ...this.form.value,
          documents: this.form.value.documents?.map((file) => file.uuid),
        },
        true,
      )
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => {
        this.store.setState({
          ...this.store.getState(),
          permitAttachments: {
            ...this.store.getState().permitAttachments,
            ...this.form.value.documents?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
          },
        });
        this.router.navigate([next], { relativeTo: this.route, state: { notification: isWizardCompleted } });
      });
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }
}
