import { CommonModule, I18nSelectPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SummaryDownloadFilesComponent } from '@shared/components/summary-download-files/summary-download-files.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { AppliedTierPipe } from '@shared/pipes/applied-tier.pipe';

import {
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { CalculationSourceStreamCategoryAppliedTier } from 'pmrv-api';

import { StatusKey } from '../../../../shared/types/permit-task.type';
import { referenceMap } from '../../../shared/default-value.map';
import { PermitApproachCategoryTierSubtaskNamePipe } from '../../../shared/pipes/subtask-name.pipe';
import { getMaxTier } from '../../../shared/tier.map';
import { calculationStatusKeyToSubtaskNameMapper, CalculationTierCommon } from '../category-tier';

@Component({
  selector: 'app-permit-calculation-category-tier-subtasks-summary-template',
  imports: [
    AppliedTierPipe,
    CommonModule,
    HtmlDiffDirective,
    I18nSelectPipe,
    LinkDirective,
    PermitApproachCategoryTierSubtaskNamePipe,
    RouterLink,
    SummaryDownloadFilesComponent,
    SummaryListComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationCategoryTierSubtaskSummaryTemplateComponent implements OnInit {
  readonly data = input<CalculationTierCommon>();
  readonly originalData = input<CalculationTierCommon>();
  readonly isEditable = input<boolean>();
  readonly statusKey = input<StatusKey>(this.route.snapshot.data.statusKey);
  readonly link = input<string | Array<string>>();

  readonly referenceMap = referenceMap;
  readonly maxTier = computed(() => getMaxTier(this.statusKey()));
  readonly newLink = computed(() => {
    return typeof this.link() === 'string' ? ['./', this.link()] : this.link();
  });
  subtaskName: keyof CalculationSourceStreamCategoryAppliedTier;

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.subtaskName = calculationStatusKeyToSubtaskNameMapper[this.statusKey()];
  }

  getChangeLink(step?: string) {
    if (step) {
      return typeof this.link() === 'string' ? ['./', this.link(), step] : [...this.link(), step];
    } else {
      return typeof this.link() === 'string' ? ['./', this.link()] : this.link();
    }
  }
}
