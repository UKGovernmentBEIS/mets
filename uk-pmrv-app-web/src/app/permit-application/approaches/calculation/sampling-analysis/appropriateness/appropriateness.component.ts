import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { APPROPRIATENESS_FORM, appropriatenessFormProvider } from './appropriateness-form.provider';

@Component({
  selector: 'app-permit-calculation-appropriateness',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './appropriateness.component.html',
  providers: [appropriatenessFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationAppropriatenessComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly form = inject<UntypedFormGroup>(APPROPRIATENESS_FORM);

  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  onContinue(): void {
    const { next } = getPermitWizardStep('calculation', 'appropriateness');

    this.route.data
      .pipe(
        switchMap((data) =>
          this.store
            .patchTask(data.taskKey, { appropriateness: this.form.value }, !!this.changing, data.statusKey)
            .pipe(this.pendingRequest.trackRequest()),
        ),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
