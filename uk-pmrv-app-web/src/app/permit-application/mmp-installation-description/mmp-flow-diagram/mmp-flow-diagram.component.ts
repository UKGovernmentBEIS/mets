import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, Observable, startWith, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { MmpFlowDiagramProvider } from './mmp-flow-diagram-form.provider';

@Component({
  selector: 'app-permit-mmp-flow-diagram',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './mmp-flow-diagram.component.html',
  providers: [MmpFlowDiagramProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpFlowDiagramComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  readonly isFileUploaded$: Observable<boolean> = this.form.get('flowDiagrams').valueChanges.pipe(
    startWith(this.form.get('flowDiagrams').value),
    map((value) => value?.length > 0),
  );
  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));

  onContinue(): void {
    const { next } = getPermitWizardStep('mmp-installation-description', 'upload-file', this.changing);

    combineLatest([this.permitTask$, this.store])
      .pipe(
        first(),
        switchMap(([permitTask, state]) =>
          this.store
            .patchTask(
              permitTask,
              {
                ...state.permit.monitoringMethodologyPlans,
                digitizedPlan: {
                  ...state.permit.monitoringMethodologyPlans?.digitizedPlan,
                  installationDescription: {
                    ...state.permit.monitoringMethodologyPlans?.digitizedPlan?.installationDescription,
                    flowDiagrams: this.form.value.flowDiagrams?.map((file) => file.uuid),
                  },
                },
              },
              true,
              'mmpInstallationDescription',
            )
            .pipe(this.pendingRequest.trackRequest()),
        ),
      )
      .subscribe(() => {
        this.store.setState({
          ...this.store.getState(),
          permitAttachments: {
            ...this.store.getState().permitAttachments,
            ...this.form.value.flowDiagrams?.reduce((result, item) => ({ ...result, [item.uuid]: item.file.name }), {}),
          },
        });
        this.router.navigate([next], { relativeTo: this.route });
      });
  }

  getDownloadUrl() {
    return this.store.createBaseFileAttachmentDownloadUrl();
  }
}
