import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { map, Observable, startWith } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { siteDiagramAddFormFactory } from './site-diagram-form.provider';

@Component({
  selector: 'app-permit-site-diagram',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './site-diagram.component.html',
  providers: [siteDiagramAddFormFactory],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitSiteDiagramComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  isFileUploaded$: Observable<boolean> = this.form.get('siteDiagrams').valueChanges.pipe(
    startWith(this.form.get('siteDiagrams').value),
    map((value) => value?.length > 0),
  );

  onSubmit(): void {
    this.store
      .postTask(
        'siteDiagrams',
        this.form.value.siteDiagrams?.map((file) => file.uuid),
        true,
      )
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => {
        this.store.setState({
          ...this.store.getState(),
          permitAttachments: {
            ...this.store.getState().permitAttachments,
            ...this.form.value.siteDiagrams?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
          },
        });

        this.router.navigate(['../'], { relativeTo: this.route });
      });
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }
}
