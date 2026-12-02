import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

@Component({
  selector: 'app-permit-application-installation-details',
  standalone: false,
  template: `
    <app-permit-task>
      <app-page-heading caption="Installation details">Confirm installation and operator details</app-page-heading>
      <app-installation-details-summary
        [hasBorders]="true"
        cssClass="summary-list--edge-border"
        [installationOperatorDetails]="installationOperatorDetails$ | async"></app-installation-details-summary>

      <div class="govuk-button-group">
        <button govukButton type="button" (click)="onContinue()">Continue</button>
      </div>
    </app-permit-task>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsComponent {
  installationOperatorDetails$ = this.store.select('installationOperatorDetails');

  constructor(
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
    readonly route: ActivatedRoute,
  ) {}

  onContinue() {
    const { next } = getPermitWizardStep('installation-details');

    this.router.navigate([next], { relativeTo: this.route });
  }
}
