import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { EstimatedAnnualEmissions } from 'pmrv-api';

@Component({
  selector: 'app-permit-installation-details-emissions-summary-template',
  standalone: false,
  templateUrl: './emissions-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitInstallationDetailsEmissionsSummaryTemplateComponent {
  readonly hasBorders = input<boolean>(true);
  readonly changeLink = input<string>('..');
  readonly isPreview = input<boolean>();
  readonly estimatedAnnualEmissions = input<EstimatedAnnualEmissions>();
  readonly originalEstimatedAnnualEmissions = input<EstimatedAnnualEmissions>();

  constructor(readonly store: PermitApplicationStore<PermitApplicationState>) {}
}
