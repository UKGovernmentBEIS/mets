import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { ConfigStore } from '@core/config/config.store';
import { PendingRequestService } from '@core/guards/pending-request.service';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import {
  getPermitWizardStep,
  isVariationRegulatorLedRequestTask,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PERMIT_TASK_FORM } from '../shared/permit-task-form.token';
import { permitTypeFormProvider } from './permit-type-form.provider';

@Component({
  selector: 'app-permit-type',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './permit-type.component.html',
  providers: [permitTypeFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitTypeComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly configStore = inject(ConfigStore);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly wastePermitEnabled$ = this.configStore
    .asObservable()
    .pipe(map((state) => state.features?.wastePermitEnabled));

  onSubmit(): void {
    const { next } = getPermitWizardStep('permit-type');
    const isWizardCompleted = this.store.isWizardCompleted('PERMIT_TYPE');

    combineLatest([this.store, this.route.data])
      .pipe(
        first(),
        switchMap(([state, data]) => {
          const { requestTaskType, reviewSectionsCompleted, permitSectionsCompleted, determination } = state;
          const sectionsCompletedData = reviewRequestTaskTypes.includes(requestTaskType)
            ? {
                reviewSectionsCompleted: {
                  ...reviewSectionsCompleted,
                  PERMIT_TYPE: isVariationRegulatorLedRequestTask(requestTaskType)
                    ? reviewSectionsCompleted?.PERMIT_TYPE
                    : false,
                },
              }
            : {
                permitSectionsCompleted: {
                  ...permitSectionsCompleted,
                  PERMIT_TYPE: [
                    isVariationRegulatorLedRequestTask(requestTaskType) ? permitSectionsCompleted?.PERMIT_TYPE : false,
                  ],
                },
              };

          return (this.store as PermitApplicationStore<PermitApplicationState>).postCategoryTask(data.permitTask, {
            ...state,
            determination: determination?.type !== 'DEEMED_WITHDRAWN' ? undefined : determination,
            permitType: this.form.get('type').value,
            ...sectionsCompletedData,
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() =>
        this.router.navigate([next], { relativeTo: this.route, state: { notification: isWizardCompleted } }),
      );
  }
}
