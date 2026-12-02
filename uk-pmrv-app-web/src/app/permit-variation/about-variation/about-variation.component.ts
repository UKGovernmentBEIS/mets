import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../core/guards/pending-request.service';
import { PERMIT_TASK_FORM } from '../../permit-application/shared/permit-task-form.token';
import { PermitVariationStore } from '../store/permit-variation.store';
import { aboutVariationFormProvider } from './about-variation-form.provider';

@Component({
  selector: 'app-permit-variation-about-variation',
  imports: [SharedModule, SharedPermitModule],
  templateUrl: './about-variation.component.html',
  providers: [aboutVariationFormProvider],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitVariationAboutVariationComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly pendingRequest = inject(PendingRequestService);
  readonly store = inject(PermitVariationStore);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  private readonly changing: boolean = this.router.currentNavigation()?.extras?.state?.changing;

  hintText = `This will help the ${
    this.store.isVariationRegulatorLedRequest ? 'operator' : 'regulator'
  } to understand the changes being proposed and the reasons for these changes. Include any effects of the changes on the capacity of the installation or of equipment within the installation.`;

  onContinue(): void {
    const { next } = getPermitWizardStep('about-variation', null, this.changing);

    this.store
      .pipe(
        first(),
        switchMap((state) => {
          return this.store.postVariationDetails({
            ...state.permitVariationDetails,
            reason: this.form.get('reason').value,
          });
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }
}
