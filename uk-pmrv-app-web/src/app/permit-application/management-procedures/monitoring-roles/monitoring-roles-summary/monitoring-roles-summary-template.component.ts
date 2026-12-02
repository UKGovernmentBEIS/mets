import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';

import { MonitoringRole } from 'pmrv-api';

import { PermitApplicationState } from '../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../store/permit-application.store';

@Component({
  selector: 'app-monitoring-roles-summary-template',
  standalone: false,
  templateUrl: './monitoring-roles-summary-template.component.html',
  styles: `
    .no-margin {
      margin-bottom: 0px !important;
    }
    .small-margin-bottom {
      margin-bottom: 30px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringRolesSummaryTemplateComponent {
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly hasBottomBorder = input<boolean>(true);
  readonly changeLink = input<string>();

  private readonly task = toSignal(this.store.getTask('monitoringReporting'));
  private readonly originalTask = toSignal(this.store.getOriginalTask('monitoringReporting'));

  readonly combinedRoles = computed(() =>
    mergeDiffArray<MonitoringRole>(this.task()?.monitoringRoles, this.originalTask()?.monitoringRoles),
  );

  readonly organisationCharts = computed(() => this.store.getDownloadUrlFiles(this.task()?.organisationCharts));
  readonly originalOrganisationCharts = computed(() =>
    this.store.getDownloadUrlFiles(this.originalTask()?.organisationCharts),
  );
}
