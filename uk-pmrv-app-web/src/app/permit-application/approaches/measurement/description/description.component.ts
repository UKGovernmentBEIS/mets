import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import { TextareaComponent } from 'govuk-components';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { descriptionFormProvider } from './description-form.provider';
import { PermitMeasurementHintComponent } from './hint.component';

@Component({
  selector: 'app-permit-measurement-description',
  imports: [
    MonitoringApproachDescriptionPipe,
    PermitMeasurementHintComponent,
    PermitTaskComponent,
    SharedModule,
    TextareaComponent,
  ],
  templateUrl: './description.component.html',
  providers: [descriptionFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementDescriptionComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  onSubmit(): void {
    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.patchTask(data.taskKey, this.form.value, true, data.statusKey)),
        this.pendingRequest.trackRequest(),
        switchMap(() => this.store),
        first(),
      )
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
