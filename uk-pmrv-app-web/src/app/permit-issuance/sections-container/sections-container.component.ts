import { ChangeDetectionStrategy, Component, OnInit, PipeTransform } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { distinctUntilChanged, first, map, Observable, take } from 'rxjs';

import { TaskStatusPipe } from '@permit-application/shared/pipes/task-status.pipe';
import { permitTypeMapLowercase } from '@permit-application/shared/utils/permit';
import {
  buildPermitDownloadFilename,
  getPreviewDocumentsInfo,
} from '@permit-application/shared/utils/previewDocuments.utils';

import { RequestActionsService, RequestItemsService } from 'pmrv-api';

import { SectionsContainerAbstractComponent } from '../../permit-application/shared/sections/sections-container-abstract.component';
import { BackLinkService } from '../../shared/back-link/back-link.service';
import { BreadcrumbService } from '../../shared/breadcrumbs/breadcrumb.service';
import { PermitIssuanceStore } from '../store/permit-issuance.store';

@Component({
  selector: 'app-sections-container',
  standalone: false,
  templateUrl: './sections-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionsContainerComponent extends SectionsContainerAbstractComponent implements OnInit {
  statusResolverPipe: PipeTransform;

  isTaskTypeAmendsSubmit$ = this.store.pipe(
    map((state) => state.requestTaskType),
    map((requestTaskType) => requestTaskType === 'PERMIT_ISSUANCE_APPLICATION_AMENDS_SUBMIT'),
  );
  isSubmitWasteTask$ = this.store.pipe(
    map((state) => state.requestTaskType === 'PERMIT_ISSUANCE_APPLICATION_SUBMIT' && state.permitType === 'WASTE'),
  );
  permitTypeMapLowercase = permitTypeMapLowercase;
  header$: Observable<string> = this.store.pipe(
    first(),
    map((state) => {
      const permitText = state.permitType === 'WASTE' ? 'monitoring plan' : 'permit';

      return `Apply for a ${state.permitType ? permitTypeMapLowercase?.[state.permitType] + ' ' + permitText : permitText}`;
    }),
  );

  previewDocuments$ = this.store.pipe(
    map((state) => {
      return getPreviewDocumentsInfo(state.requestTaskType, null, state.permitType);
    }),
  );
  customDownloadFilename$ = this.store.pipe(
    map((state) => buildPermitDownloadFilename(state.competentAuthority, 'INSTALLATION', state.accountId)),
    distinctUntilChanged(),
  );

  constructor(
    protected readonly store: PermitIssuanceStore,
    protected readonly router: Router,
    protected readonly route: ActivatedRoute,
    protected readonly requestItemsService: RequestItemsService,
    protected readonly requestActionsService: RequestActionsService,
    protected readonly backLinkService: BackLinkService,
    protected readonly breadcrumbService: BreadcrumbService,
  ) {
    super(store, router, route, requestItemsService, requestActionsService);
  }

  ngOnInit(): void {
    this.init();
    this.statusResolverPipe = new TaskStatusPipe(this.store);
  }

  viewAmends(): void {
    this.requestActions$
      .pipe(
        map(
          (actions) => actions.filter((action) => action.type === 'PERMIT_ISSUANCE_APPLICATION_RETURNED_FOR_AMENDS')[0],
        ),
        map((action) => action.id),
        take(1),
      )
      .subscribe((actionId) =>
        this.router.navigate(['/permit-issuance', 'action', actionId, 'review', 'return-for-amends'], {
          state: this.navigationState,
        }),
      );
  }
}
