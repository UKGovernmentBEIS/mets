import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, Observable, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { MonitoringApproachDescriptionPipe } from '@shared/pipes/monitoring-approach-description.pipe';
import { SharedModule } from '@shared/shared.module';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { headingMap } from '../heading';
import { procedureFormProvider } from './procedure-form.provider';

@Component({
  selector: 'app-permit-measurement-procedure',
  imports: [MonitoringApproachDescriptionPipe, PermitTaskComponent, SharedModule, SharedPermitModule, AsyncPipe],
  templateUrl: './procedure.component.html',
  providers: [procedureFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementProcedureComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  taskKey$: Observable<string> = this.route.data.pipe(map((x) => x?.taskKey));
  headingMap = headingMap;

  onSubmit(): void {
    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.postTask(data.taskKey, this.form.value, true, data.statusKey)),
        this.pendingRequest.trackRequest(),
        switchMap(() => this.store),
        first(),
      )
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
