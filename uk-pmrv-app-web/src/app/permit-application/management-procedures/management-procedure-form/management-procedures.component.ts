import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { SectionComponent } from '../../shared/section/section.component';
import { ManagementProceduresDefinitionData } from './management-procedures.interface';
import { managementProceduresFormProvider } from './management-procedures-form.provider';

@Component({
  selector: 'app-management-procedures',
  standalone: false,
  templateUrl: './management-procedures.component.html',
  providers: [managementProceduresFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManagementProceduresComponent extends SectionComponent {
  permitTask$ = this.route.data.pipe(
    map<ManagementProceduresDefinitionData, ManagementProceduresDefinitionData['permitTask']>(
      (data) => data?.permitTask,
    ),
  );
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly router: Router,
    readonly route: ActivatedRoute,
    private readonly pendingRequest: PendingRequestService,
  ) {
    super(store, router, route);
  }

  onSubmit(): void {
    const file = this.form.value.diagramAttachmentId;

    this.permitTask$
      .pipe(
        first(),
        switchMap((permitTask) =>
          this.store.postTask(
            permitTask,
            {
              ...this.form.value,
              diagramAttachmentId: file?.uuid,
              riskAssessmentAttachments: this.form.value?.riskAssessmentAttachments?.map((file) => file.uuid),
            },
            true,
          ),
        ),
      )
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => {
        if (file) {
          this.store.setState({
            ...this.store.getState(),
            permitAttachments: { ...this.store.getState().permitAttachments, [file.uuid]: file.file.name },
          });
        }
        if (this.form.value.riskAssessmentAttachments) {
          this.store.setState({
            ...this.store.getState(),
            permitAttachments: {
              ...this.store.getState().permitAttachments,
              ...this.form.value?.riskAssessmentAttachments?.reduce(
                (result, item) => ({ ...result, [item.uuid]: item.file.name }),
                {},
              ),
            },
          });
        }

        this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } });
      });
  }

  getDownloadUrl(uuid: string): string | string[] {
    return ['..', 'file-download', 'attachment', uuid];
  }

  getDownloadUrlBase() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }
}
