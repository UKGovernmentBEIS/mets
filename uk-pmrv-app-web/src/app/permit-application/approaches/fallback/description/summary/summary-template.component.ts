import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { FallbackMonitoringApproach } from 'pmrv-api';

@Component({
  selector: 'app-fallback-description-summary-template',
  imports: [SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FallbackDescriptionSummaryTemplateComponent {
  readonly hasBottomBorder = input<boolean>(true);
  readonly data = input<FallbackMonitoringApproach>();
  readonly originalData = input<FallbackMonitoringApproach>();
  readonly isEditable = input<boolean>();
  constructor(readonly store: PermitApplicationStore<PermitApplicationState>) {}
}
