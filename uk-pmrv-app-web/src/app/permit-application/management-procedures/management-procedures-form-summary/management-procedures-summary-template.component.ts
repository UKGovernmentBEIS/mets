import { ChangeDetectionStrategy, Component, Input, input, OnInit } from '@angular/core';

import { defaultIfEmpty, map, Observable } from 'rxjs';

import { AssessAndControlRisk, DataFlowActivities, ManagementProceduresDefinition } from 'pmrv-api';

import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';
import { ManagementProceduresDefinitionData } from '../management-procedure-form/management-procedures.interface';

type ManagementProceduresTask = ManagementProceduresDefinition & Partial<DataFlowActivities & AssessAndControlRisk>;

@Component({
  selector: 'app-management-procedures-summary-template',
  standalone: false,
  templateUrl: './management-procedures-summary-template.component.html',
  styles: `
    .no-margin {
      margin-bottom: 0px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManagementProceduresSummaryTemplateComponent implements OnInit {
  @Input() hasBottomBorder = true;
  @Input() taskKey: ManagementProceduresDefinitionData['permitTask'];
  readonly changeLink = input<string>();

  task$: Observable<ManagementProceduresTask>;
  originalTask$: Observable<ManagementProceduresTask>;

  constructor(readonly store: PermitApplicationStore<PermitApplicationState>) {}

  ngOnInit(): void {
    this.task$ = this.store.getTask(this.taskKey);
    this.originalTask$ = this.store.getOriginalTask(this.taskKey).pipe(
      defaultIfEmpty(undefined),
      map((originalTask) => originalTask ?? ({} as ManagementProceduresTask)),
    );
  }
}
