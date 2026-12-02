import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { map } from 'rxjs';

import { SamplingFrequencyPipe } from '@permit-application/shared/pipes/sampling-frequency.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SummaryDownloadFilesComponent } from '@shared/components/summary-download-files/summary-download-files.component';
import { HtmlDiffDirective } from '@shared/html-diff/html-diff.directive';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { isArray } from 'lodash-es';

import {
  ButtonDirective,
  LinkDirective,
  SummaryListComponent,
  SummaryListRowActionsDirective,
  SummaryListRowDirective,
  SummaryListRowKeyDirective,
  SummaryListRowValueDirective,
} from 'govuk-components';

import { CalculationTierCommon } from '../../calculation/category-tier/category-tier';

@Component({
  selector: 'app-permit-calculation-category-tier-analysis-method-list-template',
  imports: [
    ButtonDirective,
    HtmlDiffDirective,
    NgIf,
    NgFor,
    LinkDirective,
    RouterLink,
    SummaryListComponent,
    SamplingFrequencyPipe,
    SummaryDownloadFilesComponent,
    SummaryListRowDirective,
    SummaryListRowKeyDirective,
    SummaryListRowValueDirective,
    SummaryListRowActionsDirective,
  ],
  templateUrl: './analysis-method-list-template.component.html',
  styleUrl: './analysis-method-list-template.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationCategoryTierAnalysisMethodListTemplateComponent {
  readonly data = input<CalculationTierCommon['analysisMethods']>();
  readonly originalData = input<CalculationTierCommon['analysisMethods']>();
  readonly statusKey = input<string>();
  readonly isEditable = input<boolean>();
  readonly link = input<string | Array<string>>();

  readonly combinedData = computed(() => {
    const data = this.data();
    const originalData = this.originalData();

    return mergeDiffArray(data, originalData);
  });

  readonly index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  addAnalysisMethod(): void {
    const linkResult = isArray(this.link())
      ? [...this.link(), 'analysis-method-used']
      : ['./', this.link(), 'analysis-method-used'];
    this.router.navigate(linkResult, {
      relativeTo: this.route,
      state: { changing: true },
    });
  }
}
