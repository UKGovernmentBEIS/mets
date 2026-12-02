import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { first, switchMap } from 'rxjs';

import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { EmissionSourceTableComponent } from '@shared/components/emission-sources/emission-source-table/emission-source-table.component';
import { SharedModule } from '@shared/shared.module';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';

@Component({
  selector: 'app-permit-emission-sources',
  imports: [EmissionSourceTableComponent, SharedModule, SharedPermitModule, RouterLink],
  templateUrl: './emission-sources.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSourcesComponent implements PendingRequest {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);

  onSubmit(): void {
    this.route.data
      .pipe(
        first(),
        switchMap((data) => this.store.postStatus('emissionSources', true, data.permitTask)),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate(['../'], { relativeTo: this.route, state: { notification: true } }));
  }
}
