import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PERMIT_TASK_FORM } from '@permit-application/shared/permit-task-form.token';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { SharedModule } from '@shared/shared.module';

import { DigitizedPlan } from 'pmrv-api';

import { hasTwoOrMoreSubInstallationsCompleted } from '../mmp-methods';
import { MethodsToAssignPartsFormProvider } from './methods-to-assign-parts-form.provider';

@Component({
  selector: 'app-mmp-methods-to-assign-parts',
  imports: [SharedPermitModule, SharedModule],
  templateUrl: './methods-to-assign-parts.component.html',
  providers: [MethodsToAssignPartsFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MethodsToAssignPartsComponent {
  permitTask = toSignal(this.route.data.pipe(map((x) => x?.permitTask)));
  state = toSignal(this.store.pipe());
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly pendingRequest: PendingRequestService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  onSubmit() {
    const permitTask = this.permitTask();
    const monitoringMethodologyPlans = this.state().permit.monitoringMethodologyPlans;

    this.store
      .patchTask(
        permitTask,
        {
          ...monitoringMethodologyPlans,
          digitizedPlan: {
            ...monitoringMethodologyPlans?.digitizedPlan,
            methodTask: {
              ...monitoringMethodologyPlans?.digitizedPlan.methodTask,
              assignParts: this.form.value.assignParts,
            },
          } as DigitizedPlan,
        },
        hasTwoOrMoreSubInstallationsCompleted(this.state()) &&
          monitoringMethodologyPlans?.digitizedPlan.methodTask?.avoidDoubleCountToggle
          ? true
          : !!this.changing,
        'mmpMethods',
      )
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() =>
        this.router.navigate(['../avoid-double-count'], { relativeTo: this.route, state: { notification: true } }),
      );
  }
}
