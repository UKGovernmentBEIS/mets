import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, Observable, startWith, switchMap, tap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { uploadFileProvider } from './upload-file.provider';

@Component({
  selector: 'app-permit-uncertainty-upload-file',
  imports: [SharedModule, PermitTaskComponent],
  templateUrl: './upload-file.component.html',
  providers: [uploadFileProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitUncertaintyUploadFileComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly pendingRequest = inject(PendingRequestService);

  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));

  readonly isFileUploaded$: Observable<boolean> = this.form.get('files').valueChanges.pipe(
    startWith(this.form.get('files').value),
    map((value) => value?.length > 0),
  );

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }

  onContinue(): void {
    const { next } = getPermitWizardStep('uncertainty-analysis', 'upload-file');
    const isWizardCompleted = this.store.isWizardCompleted('UNCERTAINTY_ANALYSIS');

    combineLatest([this.permitTask$, this.store])
      .pipe(
        first(),
        switchMap(([permitTask, state]) =>
          this.store.postTask(
            permitTask,
            {
              ...state.permit.uncertaintyAnalysis,
              attachments: this.form.value.files?.map((file) => file.uuid),
            },
            true,
          ),
        ),
        switchMap(() => this.store),
        first(),
        tap((state) =>
          this.store.setState({
            ...state,
            permitAttachments: {
              ...state.permitAttachments,
              ...this.form.value.files?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
            },
          }),
        ),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => {
        this.router.navigate([next], { relativeTo: this.route, state: { notification: isWizardCompleted } });
      });
  }
}
