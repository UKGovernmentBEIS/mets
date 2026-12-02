import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { PermitEmissionSummariesTableComponent } from '@permit-application/shared/emission-summaries-table/emission-summaries-table.component';
import { MeasurementDevicesTableComponent } from '@permit-application/shared/measurement-devices-table/measurement-devices-table.component';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { TaskPipe } from '@permit-application/shared/pipes/task.pipe';
import { TaskStatusPipe } from '@permit-application/shared/pipes/task-status.pipe';
import { SummarySectionNonLinearComponent } from '@permit-application/shared/summary-section-non-linear/summary-section-non-linear.component';
import { getSectionStatus, reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { EmissionPointsTableComponent } from '@shared/components/emission-points/emission-points-table/emission-points-table.component';
import { EmissionSourceTableComponent } from '@shared/components/emission-sources/emission-source-table/emission-source-table.component';
import { SourceStreamsTableComponent } from '@shared/components/source-streams/source-streams-table/source-streams-table.component';
import { SharedModule } from '@shared/shared.module';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload } from 'pmrv-api';

import { PermitSiteDiagramSummaryTemplateComponent } from '../site-diagram/site-diagram-summary/site-diagram-summary-template.component';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
  displayConfirmBtn: boolean;
}

@Component({
  selector: 'app-permit-fuels-equipment-summary',
  imports: [
    DecisionContainerComponent,
    EmissionPointsTableComponent,
    EmissionSourceTableComponent,
    MeasurementDevicesTableComponent,
    PermitEmissionSummariesTableComponent,
    PermitSiteDiagramSummaryTemplateComponent,
    PermitTaskComponent,
    RouterLink,
    SharedModule,
    SummarySectionNonLinearComponent,
    SourceStreamsTableComponent,
    TaskPipe,
    TaskStatusPipe,
  ],
  templateUrl: './summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitFuelsEquipmentSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly authStore = inject(AuthStore);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly state = toSignal(this.store.pipe());
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;

  readonly originalSourceStreams = toSignal(this.store.getOriginalTask('sourceStreams'));
  readonly originalEmissionSources = toSignal(this.store.getOriginalTask('emissionSources'));
  readonly originalEmissionPoints = toSignal(this.store.getOriginalTask('emissionPoints'));
  readonly originalEmissionSummaries = toSignal(this.store.getOriginalTask('emissionSummaries'));
  readonly originalMeasurementDevicesOrMethods = toSignal(this.store.getOriginalTask('measurementDevicesOrMethods'));

  vm: Signal<ViewModel> = computed(() => {
    const { requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const isEditable = this.isEditable();
    const isReviewTask =
      reviewRequestTaskTypes.includes(requestTaskType) ||
      (reviewRequestActionTypes.includes(requestActionType) &&
        this.authStore.getState().userState.roleType !== 'OPERATOR');
    const groupKey = this.groupKey();
    const notification = this.notification;
    const isSubtaskCompleted =
      permitSectionsCompleted['FUELS_AND_EQUIPMENT']?.[0] ||
      permitSectionsCompleted['FUELS_AND_EQUIPMENT'] === undefined;

    return {
      isEditable,
      isReviewTask,
      groupKey,
      notification,
      displayConfirmBtn: !isSubtaskCompleted && this.store.isWizardCompleted('FUELS_AND_EQUIPMENT'),
    };
  });

  getStatus(section: string): TaskItemStatus {
    return getSectionStatus(this.store.getState(), section);
  }

  onSubmit() {
    this.store
      .postTask('FUELS_AND_EQUIPMENT', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route }));
  }
}
