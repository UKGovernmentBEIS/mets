import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { BehaviorSubject, catchError, combineLatest, iif, map, Observable, of, switchMap, takeUntil } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { DestroySubject } from '@core/services/destroy-subject.service';
import { AuthStore, selectUserRoleType } from '@core/store';
import { catchNotFoundRequest, ErrorCode } from '@error/not-found-error';
import { DecisionContainerComponent } from '@permit-application/review/decision/decision-container/decision-container.component';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import {
  getPermitWizardStep,
  reviewRequestActionTypes,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import {
  CompanyInformationService,
  CompanyProfileDTO,
  EnvironmentalPermitsAndLicences,
  InstallationOperatorDetails,
  Permit,
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  RegulatedActivity,
} from 'pmrv-api';

interface ViewModel {
  notification: boolean;
  isEditable: boolean;
  installationOperatorDetails: InstallationOperatorDetails;
  originalInstallationOperatorDetails: InstallationOperatorDetails;
  environmentalPermitsAndLicences: EnvironmentalPermitsAndLicences;
  originalEnvironmentalPermitsAndLicences: EnvironmentalPermitsAndLicences;
  installationDescription: Permit['installationDescription'];
  originalInstallationDescription: Permit['installationDescription'];
  regulatedActivities: RegulatedActivity[];
  originalRegulatedActivities: RegulatedActivity[];
  estimatedAnnualEmissions: Permit['estimatedAnnualEmissions'];
  originalEstimatedAnnualEmissions: Permit['estimatedAnnualEmissions'];
  isSubtaskCompleted: boolean;
  isReviewTask: boolean;
  groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'];
}

@Component({
  selector: 'app-permit-installation-details-summary',
  imports: [DecisionContainerComponent, SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './summary.component.html',
  styles: `
    .summary-bottom-button {
      a {
        margin-bottom: 0px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsSummaryComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState & PermitVariationState>);
  private readonly pendingRequest = inject(PendingRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly companyInformationService = inject(CompanyInformationService);
  private readonly authStore = inject(AuthStore);
  private readonly destroy$ = inject(DestroySubject);
  private readonly state = toSignal(this.store.pipe());
  private readonly notification: boolean = this.router.currentNavigation()?.extras.state?.notification;
  private readonly groupKey = toSignal(this.route.data.pipe(map((data) => data.groupKey)));

  showDiff = toSignal(this.store.showDiff$);
  errorMessage$ = new BehaviorSubject<string>(null);

  vm: Signal<ViewModel> = computed(() => {
    const {
      isEditable,
      installationOperatorDetails,
      requestTaskType,
      requestActionType,
      permitSectionsCompleted,
      originalPermitContainer,
      permit: {
        environmentalPermitsAndLicences,
        installationDescription,
        regulatedActivities,
        estimatedAnnualEmissions,
      } = {},
    } = this.state();
    const isSubtaskCompleted =
      permitSectionsCompleted['INSTALLATION_DETAILS']?.[0] ||
      permitSectionsCompleted['INSTALLATION_DETAILS'] === undefined;
    const showDiff = this.showDiff();

    return {
      notification: this.notification,
      isEditable,
      installationOperatorDetails,
      originalInstallationOperatorDetails: showDiff ? originalPermitContainer?.installationOperatorDetails : null,
      environmentalPermitsAndLicences,
      originalEnvironmentalPermitsAndLicences: showDiff
        ? originalPermitContainer?.permit?.environmentalPermitsAndLicences
        : null,
      installationDescription,
      originalInstallationDescription: showDiff ? originalPermitContainer?.permit?.installationDescription : null,
      regulatedActivities,
      originalRegulatedActivities: showDiff ? originalPermitContainer?.permit?.regulatedActivities : null,
      estimatedAnnualEmissions,
      originalEstimatedAnnualEmissions: showDiff ? originalPermitContainer?.permit?.estimatedAnnualEmissions : null,
      isSubtaskCompleted,
      isReviewTask:
        reviewRequestTaskTypes.includes(requestTaskType) ||
        (reviewRequestActionTypes.includes(requestActionType) &&
          this.authStore.getState().userState.roleType !== 'OPERATOR'),
      groupKey: this.groupKey(),
    };
  });

  userRoleType$ = this.authStore.pipe(selectUserRoleType, takeUntil(this.destroy$));
  installationOperatorDetails$ = this.store.select('installationOperatorDetails');

  companiesHouse$: Observable<CompanyProfileDTO> = combineLatest([
    this.installationOperatorDetails$,
    this.userRoleType$,
  ]).pipe(
    switchMap(([instOpDetails, roleType]) => {
      return iif(
        () => roleType === 'REGULATOR',
        this.companyInformationService.getCompanyProfileByRegistrationNumber(instOpDetails.companyReferenceNumber),
        of({}) as any,
      );
    }),
    catchNotFoundRequest(ErrorCode.NOTFOUND1001, () => {
      this.errorMessage$.next('The registration number was not found at the Companies House');
      return of({}) as any;
    }),
    catchError(() => {
      this.errorMessage$.next('The Companies House service is unavailable at the moment. Try again later');
      return of({}) as any;
    }),
  );

  onSubmit() {
    const { next } = getPermitWizardStep('installation-details', 'summary');

    this.store
      .postTask('INSTALLATION_DETAILS', null, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route }));
  }
}
