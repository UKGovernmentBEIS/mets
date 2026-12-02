import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../../../core/interfaces/pending-request.interface';
import { RECONCILIATION_FORM, reconciliationFormProvider } from './reconciliation-form.provider';

@Component({
  selector: 'app-permit-calculation-reconciliation',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './reconciliation.component.html',
  providers: [reconciliationFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitColculationReconciliationComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(RECONCILIATION_FORM);

  onContinue(): void {
    const { next } = getPermitWizardStep('calculation', 'reconciliation');

    this.route.data
      .pipe(
        switchMap((data) =>
          this.store
            .postTask(data.taskKey, this.form.value, true, data.statusKey)
            .pipe(this.pendingRequest.trackRequest()),
        ),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
