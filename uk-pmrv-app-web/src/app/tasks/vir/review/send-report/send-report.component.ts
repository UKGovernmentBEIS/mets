import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { first, map, Subject, takeUntil, tap } from 'rxjs';

import { DestroySubject } from '@core/services/destroy-subject.service';
import { BreadcrumbService } from '@shared/breadcrumbs/breadcrumb.service';
import { VirService } from '@tasks/vir/core/vir.service';
import { reviewWizardComplete } from '@tasks/vir/review/review.wizard';
import { getPreviewDocumentsInfo } from '@tasks/vir/shared/utils/previewDocumentsVir.util';

import { RequestItemsService } from 'pmrv-api';

@Component({
  selector: 'app-send-report',
  standalone: false,
  templateUrl: './send-report.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SendReportComponent implements OnInit, OnDestroy {
  pendingRfi$: Subject<boolean> = new Subject<boolean>();

  constructor(
    private readonly virService: VirService,
    private readonly route: ActivatedRoute,
    private readonly destroy$: DestroySubject,
    private readonly requestItemsService: RequestItemsService,
    private readonly breadcrumbService: BreadcrumbService,
  ) {}

  readonly taskId$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('taskId'))));
  readonly accountId$ = this.virService.requestTaskItem$.pipe(map((data) => data.requestInfo.accountId));
  referenceCode = this.virService.requestId;
  isSendReportAvailable$ = this.virService.payload$.pipe(map((payload) => reviewWizardComplete(payload)));
  isEditable$ = this.virService.isEditable$;
  previewDocuments = getPreviewDocumentsInfo('VIR_NOTIFY_OPERATOR_FOR_DECISION');

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((paramMap) => {
      const link = ['/tasks', paramMap.get('taskId'), 'vir', 'review'];
      this.breadcrumbService.show([{ text: 'Review verifier improvement report', link }]);
    });

    this.requestItemsService
      .getItemsByRequest(this.referenceCode)
      .pipe(
        first(),
        tap((res) => this.pendingRfi$.next(res.items.some((i) => 'VIR_WAIT_FOR_RFI_RESPONSE' === i.taskType))),
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.breadcrumbService.clear();
  }
}
