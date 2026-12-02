import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';
import { SharedModule } from '@shared/shared.module';

import { DigitizedMmpInstallationDescription } from 'pmrv-api';

import { ConnectionListSummaryTemplateComponent } from '../summary/connection-list-summary-template/connection-list-summary-template.component';

interface ViewModel {
  isEditable: boolean;
  changing: boolean;
  connections: DigitizedMmpInstallationDescription['connections'];
  originalConnections: DigitizedMmpInstallationDescription['connections'];
}

@Component({
  selector: 'app-permit-mmp-connections',
  imports: [
    SharedModule,
    RouterLink,
    ConnectionListSummaryTemplateComponent,
    PermitTaskComponent,
    PageHeadingComponent,
    AsyncPipe,
    TaskPipe,
  ],
  templateUrl: './connections.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMmpConnectionsComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);

  private readonly state = toSignal(this.store.pipe());
  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;

  readonly vm: Signal<ViewModel> = computed(() => {
    const state = this.state();
    const isEditable = state.isEditable;
    const {
      originalPermitContainer: {
        permit: {
          monitoringMethodologyPlans: {
            digitizedPlan: { installationDescription: { connections: originalConnections } = {} } = {},
          } = {},
        } = {},
      } = {},
      permit: {
        monitoringMethodologyPlans: { digitizedPlan: { installationDescription: { connections } = {} } = {} },
      } = {},
    } = state;

    return { isEditable, changing: this.changing, connections, originalConnections };
  });

  onSubmit(): void {
    const { next } = getPermitWizardStep('mmp-installation-description', 'connections', this.changing);

    this.router.navigate([next], { relativeTo: this.route });
  }
}
