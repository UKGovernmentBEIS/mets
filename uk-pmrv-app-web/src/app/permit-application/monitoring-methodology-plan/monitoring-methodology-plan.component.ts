import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, switchMap } from 'rxjs';

import { mmpReviewGroupsTasks } from '@permit-application/review/utils/review.permit';
import { getPermitWizardStep } from '@permit-application/shared/utils';

import { PendingRequestService } from '../../core/guards/pending-request.service';
import { PendingRequest } from '../../core/interfaces/pending-request.interface';
import { PERMIT_TASK_FORM } from '../shared/permit-task-form.token';
import { PermitApplicationState } from '../store/permit-application.state';
import { PermitApplicationStore } from '../store/permit-application.store';
import { mmpStatuses } from './mmp-status';
import { monitoringMethodologyPlanAddFormFactory } from './monitoring-methodology-plan-form.provider';

@Component({
  selector: 'app-monitoring-methodology-plan',
  standalone: false,
  templateUrl: './monitoring-methodology-plan.component.html',
  providers: [monitoringMethodologyPlanAddFormFactory],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringMethodologyPlanComponent implements PendingRequest {
  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  constructor(
    @Inject(PERMIT_TASK_FORM) readonly form: UntypedFormGroup,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly pendingRequest: PendingRequestService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  onContinue(): void {
    const { next } = getPermitWizardStep('monitoring-methodology-plan', null, this.changing);
    const isDigitizedMMP = this.store.getState().isRequestTask && this.store.getState()?.features?.['digitized-mmp'];
    let oldExist = false;
    let OtherPermitSectionsToChangeExceptMain = {};
    let OtherReviewSectionsToChangeExceptMain = {};
    if (!this.form.dirty) {
      this.router.navigate([next], { relativeTo: this.route });
    } else {
      combineLatest([this.route.data, this.store])
        .pipe(
          first(),
          switchMap(([data, state]) => {
            oldExist = state.permit?.monitoringMethodologyPlans?.exist;

            const newInitialPermitSections = { ...state.permitSectionsCompleted };
            delete newInitialPermitSections?.['MMP_SUB_INSTALLATION_Fallback_Approach'];
            delete newInitialPermitSections?.['MMP_SUB_INSTALLATION_Product_Benchmark'];
            delete newInitialPermitSections?.['mmpMethods'];
            delete newInitialPermitSections?.['mmpInstallationDescription'];
            delete newInitialPermitSections?.['mmpProcedures'];
            delete newInitialPermitSections?.['mmpEnergyFlows'];

            OtherPermitSectionsToChangeExceptMain =
              !this.form.value.exist && state?.features?.['digitized-mmp']
                ? mmpStatuses.reduce(
                    (acc, section) => {
                      delete acc[section];
                      return acc;
                    },
                    { ...newInitialPermitSections },
                  )
                : state.permitSectionsCompleted;

            const newInitialReviewSections = { ...state.reviewSectionsCompleted };
            Object.keys(mmpReviewGroupsTasks).forEach(
              (mmpGroup: string) => (newInitialReviewSections[mmpGroup] = false),
            );

            OtherReviewSectionsToChangeExceptMain =
              !this.form.value.exist && state?.features?.['digitized-mmp']
                ? mmpStatuses.reduce(
                    (acc, section) => {
                      delete acc[section];
                      return acc;
                    },
                    { ...state.reviewSectionsCompleted },
                  )
                : !oldExist && this.form.value.exist
                  ? newInitialReviewSections
                  : state.reviewSectionsCompleted;

            return this.store
              .postTask(
                data.permitTask,
                {
                  ...(this.form.value.exist ? state.permit.monitoringMethodologyPlans : {}),
                  ...(this.form.value.exist ? this.form.value : { exist: this.form.value.exist, plans: null }),
                },
                isDigitizedMMP ? true : false,
                null,
                null,
                OtherPermitSectionsToChangeExceptMain,
                OtherReviewSectionsToChangeExceptMain,
              )
              .pipe(this.pendingRequest.trackRequest());
          }),
          switchMap(() => this.store),
          first(),

          this.pendingRequest.trackRequest(),
        )
        .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
    }
  }
}
