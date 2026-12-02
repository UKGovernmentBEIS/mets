import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { EmissionPointsTableComponent } from '@shared/components/emission-points/emission-points-table/emission-points-table.component';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';

@Component({
  selector: 'app-permit-emission-points',
  imports: [EmissionPointsTableComponent, SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './emission-points.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionPointsComponent implements PendingRequest {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);

  onSubmit(): void {
    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.postStatus('emissionPoints', true, data.permitTask)),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
