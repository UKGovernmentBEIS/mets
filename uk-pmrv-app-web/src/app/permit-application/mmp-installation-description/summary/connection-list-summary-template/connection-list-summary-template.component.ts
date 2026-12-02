import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import {
  ConnectionEntityTypePipe,
  ConnectionFlowDirectionTypePipe,
  ConnectionTypePipe,
} from '@permit-application/mmp-installation-description/pipes';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { InstallationConnection } from 'pmrv-api';

@Component({
  selector: 'app-permit-connection-list-summary-template',
  imports: [
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
    LinkDirective,
    RouterLink,
    ConnectionEntityTypePipe,
    ConnectionTypePipe,
    ConnectionFlowDirectionTypePipe,
    HtmlDiffDirective,
  ],
  templateUrl: './connection-list-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionListSummaryTemplateComponent {
  readonly connections = input.required<Array<InstallationConnection>>();
  readonly originalConnections = input.required<Array<InstallationConnection>>();
  readonly isEditable = input.required<boolean>();
  readonly baseLink = input('');
  readonly hasBottomBorder = input(true);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly combinedConnections = computed(() => {
    const originalArray = this.originalConnections();
    const currentArray = this.connections();

    return mergeDiffArray(currentArray, originalArray);
  });

  changeClick(wizardStep?: string): void {
    this.router.navigate(['../' + wizardStep], { relativeTo: this.route, state: { changing: true } });
  }
}
