import { ChangeDetectionStrategy, Component, EventEmitter, inject, input, Output } from '@angular/core';

import { combineLatest, first, map, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload, UIConfigurationService } from 'pmrv-api';

import { findAmendedGroupsByReviewGroups } from '../../amend/amend';
import { PermitAmendGroup } from '../types/amend.permit.type';
import { getSectionStatus } from '../utils';
import { amendRequestTaskTypes, permitTypeMap } from '../utils/permit';

@Component({
  selector: 'app-permit-sections',
  standalone: false,
  templateUrl: './sections.component.html',
  styles: `
    ol {
      padding-inline-start: 0px;
      list-style-type: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionsComponent {
  readonly hideSubmit = input<boolean>();
  readonly submitLabel = input('Submit');
  readonly submitButtonLabel = input('Check & submit');
  readonly isSubmitDisabled = input<boolean>();
  readonly submitLink = input<string>();
  readonly submitLinkText = input<string>();
  readonly submitLinkStatus = input<TaskItemStatus>();
  readonly isReview = input<boolean>(false);

  @Output() readonly submitApplication = new EventEmitter();

  private readonly uiConfigurationService = inject(UIConfigurationService);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  sectionStatus = getSectionStatus;
  isTaskTypeAmendsSubmit$ = this.store.pipe(
    map((state) => state.requestTaskType),
    map((requestTaskType) => amendRequestTaskTypes.includes(requestTaskType)),
  );

  permitType$ = this.store.pipe(
    map((state) => state.permitType),
    map((permitType) => permitTypeMap[permitType]),
  );

  amendedReviewGroups$: Observable<PermitAmendGroup[]> = this.store.pipe(
    first(),
    map((state) =>
      findAmendedGroupsByReviewGroups(
        Object.keys(
          state.reviewGroupDecisions,
        ) as PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'][],
      ),
    ),
  );

  showMMPTasks$ = combineLatest([this.store, this.uiConfigurationService.getUIConfiguration()]).pipe(
    map(([state, uiConfiguration]) => {
      const digitizedMMP = uiConfiguration.features?.['digitized-mmp'];
      return state.permit?.monitoringMethodologyPlans?.exist && digitizedMMP;
    }),
  );

  isTask$: Observable<boolean> = this.store.pipe(map((state) => state.isRequestTask));

  digitizedPlans$ = this.store.pipe(map((state) => state.permit?.monitoringMethodologyPlans?.digitizedPlan));
}
