import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { DigitizedMmpInstallationDescription } from 'pmrv-api';

@Component({
  selector: 'app-mmp-installation-description-summary-template',
  imports: [RouterLink, SharedModule, AsyncPipe],
  templateUrl: './mmp-installation-description-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MmpInstallationDescriptionSummaryTemplateComponent {
  readonly installationDescription = input.required<DigitizedMmpInstallationDescription>();
  readonly originalInstallationDescription = input.required<DigitizedMmpInstallationDescription>();
  readonly isPreview = input<boolean>();
  readonly hasBottomBorder = input(true);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  changeClick(wizardStep?: string): void {
    this.router.navigate(['../' + wizardStep], { relativeTo: this.route, state: { changing: true } });
  }
}
