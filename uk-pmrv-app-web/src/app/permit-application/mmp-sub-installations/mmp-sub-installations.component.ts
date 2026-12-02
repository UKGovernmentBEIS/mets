import { ChangeDetectionStrategy, Component, computed, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map, shareReplay } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { AuthStore } from '@core/store';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { reviewRequestActionTypes, reviewRequestTaskTypes } from '@permit-application/shared/utils';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { mergeDiffSubInstallations } from '@shared/html-diff/merge-diff-array';
import { SubInstallationTypePipe } from '@shared/pipes/sub-installation-type.pipe';
import { SharedModule } from '@shared/shared.module';
import { statusMap } from '@shared/task-list/task-item/status.map';

import { GovukTableColumn } from 'govuk-components';

import {
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  RequestInfoDTO,
  SubInstallation,
  SubInstallationTypesService,
} from 'pmrv-api';

import { isFallbackApproach, isProductBenchmark } from './mmp-sub-installations-status';
interface ViewModel {
  isEditable: boolean;
  notification: boolean;
  isSubtaskCompleted: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}
@Component({
  selector: 'app-mmp-sub-installations',
  imports: [SharedModule, SharedPermitModule, DecisionContainerComponent, RouterLink],
  templateUrl: './mmp-sub-installations.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MmpSubInstallationsComponent implements PendingRequest {
  permitTask$ = this.route.data.pipe(map((x) => x?.permitTask));
  competentAuthority: RequestInfoDTO['competentAuthority'] = this.store.getState().competentAuthority;
  isEditable$ = this.store.pipe(map((state) => state.isEditable));
  isTask = toSignal(this.store.pipe(map((state) => state.isRequestTask)));
  creationDate = toSignal(this.store.pipe(map((state) => state.requestActionCreationDate)));
  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  vm: Signal<ViewModel> = computed(() => {
    const { isEditable, requestTaskType, requestActionType, permitSectionsCompleted } = this.state();
    const isSubtaskCompleted = permitSectionsCompleted['MMP_SUB_INSTALLATION']?.[0];

    return {
      notification: this.notification,
      isEditable,
      isSubtaskCompleted,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.getMmpFallbackGroupKey(reviewRequestActionTypes.includes(requestActionType)),
    };
  });

  getSubInstallationTypesDetails$ = this.subInstallationTypesService
    .getSubInstallationTypesDetails()
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));

  readonly subInstallationTypesDetails = toSignal(this.getSubInstallationTypesDetails$);

  readonly subInstallationsSignal = toSignal(
    this.store.findTask<SubInstallation[]>('monitoringMethodologyPlans.digitizedPlan.subInstallations'),
    { initialValue: [] },
  );

  readonly originalSubInstallationsSignal = toSignal(
    this.store.findOriginalTask<SubInstallation[]>('monitoringMethodologyPlans.digitizedPlan.subInstallations'),
    { initialValue: [] },
  );

  readonly subInstallations = computed(() => {
    const subInstallationDetails = this.subInstallationTypesDetails();

    return this.subInstallationsSignal()?.map((subInstallation) => ({
      ...subInstallation,
      coveredByUKCBAM: subInstallationDetails?.find(
        (item) => item.subInstallationType === subInstallation.subInstallationType,
      )?.coveredByUKCBAM,
    }));
  });

  readonly originalSubInstallations = computed(() => {
    const subInstallationDetails = this.subInstallationTypesDetails();

    return this.originalSubInstallationsSignal()?.map((subInstallation) => ({
      ...subInstallation,
      coveredByUKCBAM: subInstallationDetails?.find(
        (item) => item.subInstallationType === subInstallation.subInstallationType,
      )?.coveredByUKCBAM,
    }));
  });

  readonly productBenchmarks = computed(() => {
    const subInstallations = this.subInstallations();
    return subInstallations?.filter((subInstallation) => isProductBenchmark(subInstallation.subInstallationType));
  });

  readonly originalProductBenchmarks = computed(() => {
    const originalSubInstallations = this.originalSubInstallations();
    return originalSubInstallations?.filter((subInstallation) =>
      isProductBenchmark(subInstallation.subInstallationType),
    );
  });

  combinedProductBenchmarks = computed(() => {
    const currentArray = this.productBenchmarks();
    const originalArray = this.originalProductBenchmarks();

    return mergeDiffSubInstallations(currentArray, originalArray);
  });

  readonly fallbackApproaches = computed(() => {
    const subInstallations = this.subInstallations();
    return subInstallations?.filter((subInstallation) => isFallbackApproach(subInstallation.subInstallationType));
  });

  readonly originalFallbackApproaches = computed(() => {
    const originalSubInstallations = this.originalSubInstallations();
    return originalSubInstallations?.filter((subInstallation) =>
      isFallbackApproach(subInstallation.subInstallationType),
    );
  });

  combinedFallbackApproaches = computed(() => {
    const currentArray = this.fallbackApproaches();
    const originalArray = this.originalFallbackApproaches();

    return mergeDiffSubInstallations(currentArray, originalArray);
  });

  cbamEnabled: Signal<boolean> = computed(() => {
    const subDetails = this.subInstallationTypesDetails();
    const isTask = this.isTask();
    const creationDate = this.creationDate();

    const cbamToggle = subDetails.some(
      (item) =>
        (item.subInstallationType == 'HYDROGEN_CBAM' && item.valid) ||
        (item.subInstallationType == 'HYDROGEN_NON_CBAM' && item.valid) ||
        (item.subInstallationType == 'IRON_CASTING_CBAM' && item.valid) ||
        (item.subInstallationType == 'IRON_CASTING_NON_CBAM' && item.valid) ||
        (item.subInstallationType == 'FUEL_BENCHMARK_CL_CBAM' && item.valid) ||
        (item.subInstallationType == 'FUEL_BENCHMARK_CL_NON_CBAM' && item.valid) ||
        (item.subInstallationType == 'HEAT_BENCHMARK_CL_CBAM' && item.valid) ||
        (item.subInstallationType == 'HEAT_BENCHMARK_CL_NON_CBAM' && item.valid) ||
        (item.subInstallationType == 'PROCESS_EMISSIONS_CL_CBAM' && item.valid) ||
        (item.subInstallationType == 'PROCESS_EMISSIONS_CL_NON_CBAM' && item.valid),
    );

    return isTask ? !!cbamToggle : new Date(creationDate) > new Date('2027-01-01T00:00:00.000Z');
  });

  columns: Signal<GovukTableColumn<any>[]> = computed(() => {
    const cbam = this.cbamEnabled();
    return cbam
      ? [
          { field: 'type', header: 'Sub-installation type', widthClass: 'govuk-!-width-one-quarter' },
          { field: 'carbon', header: 'Carbon leakage', widthClass: 'govuk-!-width-one-quarter' },
          { field: 'coveredByUKCBAM', header: 'Covered by UK CBAM', widthClass: 'govuk-!-width-one-quarter' },
          { field: 'action', header: '', widthClass: 'govuk-input--width-10' },
          { field: 'status', header: '' },
        ]
      : [
          { field: 'type', header: 'Sub-installation type', widthClass: 'govuk-!-width-one-quarter' },
          { field: 'carbon', header: 'Carbon leakage', widthClass: 'govuk-!-width-one-quarter' },
          { field: 'action', header: '', widthClass: 'govuk-!-width-one-quarter' },
          { field: 'status', header: '', widthClass: 'govuk-!-width-one-quarter' },
        ];
  });

  statusMap = statusMap;

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
    readonly pendingRequest: PendingRequestService,
    private readonly route: ActivatedRoute,
    readonly router: Router,
    private readonly subInstallationTypesService: SubInstallationTypesService,
    private readonly authStore: AuthStore,
  ) {}

  hiddenTextOnRemove(type: SubInstallation['subInstallationType']): string {
    const subInstallationPipe = new SubInstallationTypePipe();
    const typeFormatted = subInstallationPipe.transform(type);
    const lowerCaseFirstLetterType = typeFormatted.charAt(0).toLowerCase() + typeFormatted.slice(1);
    return `${lowerCaseFirstLetterType} sub-installation`;
  }

  getMmpFallbackGroupKey(isAction: boolean) {
    return !isAction
      ? this.groupKey()
      : this.state()?.reviewGroupDecisions[this.groupKey()]
        ? this.groupKey()
        : this.state()?.reviewGroupDecisions['MONITORING_METHODOLOGY_PLAN']
          ? 'MONITORING_METHODOLOGY_PLAN'
          : null;
  }
}
