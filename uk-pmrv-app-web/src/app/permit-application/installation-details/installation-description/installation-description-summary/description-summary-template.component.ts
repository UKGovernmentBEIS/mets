/* eslint-disable @angular-eslint/component-max-inline-declarations */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { InstallationDescription } from 'pmrv-api';

@Component({
  selector: 'app-permit-installation-details-description-summary-template',
  standalone: false,
  templateUrl: './description-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitInstallationDetailsDescriptionSummaryTemplateComponent {
  readonly hasBottomBorder = input<boolean>(true);
  readonly installationDescription = input<InstallationDescription>();
  readonly originalInstallationDescription = input<InstallationDescription>();
  readonly changeLink = input<string>();
  readonly isEditable = input<boolean>();
}
