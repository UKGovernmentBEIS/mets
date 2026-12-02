import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { UncertaintyAnalysis } from 'pmrv-api';

import { PendingRequestService } from '../../core/guards/pending-request.service';
import { PERMIT_TASK_FORM } from '../shared/permit-task-form.token';
import { uncertaintyAnalysisFormProvider } from './uncertainty-analysis-form.provider';

@Component({
  selector: 'app-permit-uncertainty-analysis',
  imports: [SharedModule, PermitTaskComponent],
  templateUrl: './uncertainty-analysis.component.html',
  providers: [uncertaintyAnalysisFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitUncertaintyAnalysisComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly pendingRequest = inject(PendingRequestService);

  onContinue(): void {
    const formValue = this.form.value as UncertaintyAnalysis;
    const { next } = getPermitWizardStep('uncertainty-analysis', null);

    this.route.data
      .pipe(
        first(),
        switchMap((data) =>
          this.store
            .patchTask(
              data.permitTask,
              formValue.exist ? formValue : { exist: formValue.exist, attachments: null },
              !formValue.exist,
            )
            .pipe(this.pendingRequest.trackRequest()),
        ),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
