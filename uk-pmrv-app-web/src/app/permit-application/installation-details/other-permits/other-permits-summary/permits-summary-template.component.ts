/* eslint-disable @angular-eslint/component-max-inline-declarations */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { DiffItem } from '@shared/html-diff/diff-item.type';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';

import { GovukTableColumn } from 'govuk-components';

import { EnvironmentalPermitsAndLicences } from 'pmrv-api';

@Component({
  selector: 'app-permit-installation-details-permits-summary-template',
  standalone: false,
  templateUrl: './permits-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent {
  readonly hasBottomBorder = input(true);
  readonly changeLink = input<string>();
  readonly isEditable = input<boolean>();
  readonly environmentalPermitsAndLicences = input<EnvironmentalPermitsAndLicences>();
  readonly originalEnvironmentalPermitsAndLicences = input<EnvironmentalPermitsAndLicences>();
  readonly exist = input<DiffItem<boolean>>();

  combinedEnvPermitOrLicences = computed(() => {
    const originalArray = this.originalEnvironmentalPermitsAndLicences()?.envPermitOrLicences;
    const currentArray = this.environmentalPermitsAndLicences()?.envPermitOrLicences;

    return mergeDiffArray(currentArray, originalArray);
  });

  combinedExist = computed(() => {
    const originalExist = this.originalEnvironmentalPermitsAndLicences()?.exist;
    const currentExist = this.environmentalPermitsAndLicences()?.exist;

    return {
      previous: originalExist,
      current: currentExist,
    };
  });

  columns: GovukTableColumn[] = [
    { field: 'type', header: 'Type', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'num', header: 'Number', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'issuingAuthority', header: 'Issuing authority', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'permitHolder', header: 'Permit holder', widthClass: 'govuk-!-width-one-quarter' },
    { field: 'change', header: '', widthClass: 'govuk-input--width-2' },
  ];
}
