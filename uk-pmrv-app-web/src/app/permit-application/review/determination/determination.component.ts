import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { EMPTY, first, iif, mergeMap, of, switchMap } from 'rxjs';

import { PermitIssuanceGrantDetermination } from 'pmrv-api';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';
import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';
import { addNewMmpSectionsForReview } from '../utils/review';

@Component({
  selector: 'app-determination',
  standalone: false,
  templateUrl: './determination.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeterminationComponent implements PendingRequest {
  isGrantDisplayed$ = this.store.isDeterminationGrantButtonDisplayed$();
  isRejectDisplayed$ = this.store.isDeterminationRejectButtonDisplayed$();

  header = this.store.getDeterminationHeader();
  headerHint = this.store.getDeterminationHeaderHint();
  approveText = this.store.getDeterminationGrantText();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    readonly store: PermitApplicationStore<PermitApplicationState>,
    readonly pendingRequest: PendingRequestService,
  ) {}

  onContinue(type: PermitIssuanceGrantDetermination['type']): void {
    if (!this.determinationChanged(type)) {
      this.router.navigate(['reason'], { relativeTo: this.route });
    } else {
      this.store
        .pipe(
          first(),
          mergeMap(() =>
            iif(
              () =>
                this.store.getState().reviewGroupDecisions?.MMP_ENERGY_FLOWS === undefined &&
                this.store.getState().permit.monitoringMethodologyPlans.exist,
              this.store.postReview(
                addNewMmpSectionsForReview(this.store.getState(), 'MMP_ENERGY_FLOWS').reviewGroupDecisions,
                'MMP_ENERGY_FLOWS',
              ),
              of(EMPTY),
            ),
          ),
          mergeMap(() =>
            iif(
              () =>
                this.store.getState().reviewGroupDecisions?.MMP_INSTALLATION_DESCRIPTION === undefined &&
                this.store.getState().permit.monitoringMethodologyPlans.exist,
              this.store.postReview(
                addNewMmpSectionsForReview(this.store.getState(), 'MMP_INSTALLATION_DESCRIPTION').reviewGroupDecisions,
                'MMP_INSTALLATION_DESCRIPTION',
              ),
              of(EMPTY),
            ),
          ),
          mergeMap(() =>
            iif(
              () =>
                this.store.getState().reviewGroupDecisions?.MMP_SUB_INSTALLATION === undefined &&
                this.store.getState().permit.monitoringMethodologyPlans.exist,
              this.store.postReview(
                addNewMmpSectionsForReview(this.store.getState(), 'MMP_SUB_INSTALLATION').reviewGroupDecisions,
                'MMP_SUB_INSTALLATION',
              ),
              of(EMPTY),
            ),
          ),
          mergeMap(() =>
            iif(
              () =>
                this.store.getState().reviewGroupDecisions?.MMP_METHODS === undefined &&
                this.store.getState().permit.monitoringMethodologyPlans.exist,
              this.store.postReview(
                addNewMmpSectionsForReview(this.store.getState(), 'MMP_METHODS').reviewGroupDecisions,
                'MMP_METHODS',
              ),
              of(EMPTY),
            ),
          ),
          mergeMap(() =>
            iif(
              () =>
                this.store.getState().reviewGroupDecisions?.MMP_PROCEDURES === undefined &&
                this.store.getState().permit.monitoringMethodologyPlans.exist,
              this.store.postReview(
                addNewMmpSectionsForReview(this.store.getState(), 'MMP_PROCEDURES').reviewGroupDecisions,
                'MMP_PROCEDURES',
              ),
              of(EMPTY),
            ),
          ),
          switchMap(() => this.store.postDetermination({ type }, false)),
          this.pendingRequest.trackRequest(),
        )
        .subscribe(() => this.router.navigate(['reason'], { relativeTo: this.route }));
    }
  }

  determinationChanged(type: PermitIssuanceGrantDetermination['type']): boolean {
    return this.store.getState().determination?.type !== type;
  }
}
