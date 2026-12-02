/* eslint-disable @angular-eslint/component-max-inline-declarations */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { mergeDiffRegulatorActivities } from '@shared/html-diff/merge-diff-array';

import { GovukTableColumn } from 'govuk-components';

import { RegulatedActivity } from 'pmrv-api';

@Component({
  selector: 'app-permit-installation-details-regulated-activities-summary-template',
  standalone: false,
  templateUrl: './regulated-activities-summary-template.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent {
  readonly hasBottomBorder = input<boolean>(true);
  readonly regulatedActivities = input<RegulatedActivity[]>();
  readonly originalRegulatedActivities = input<RegulatedActivity[]>();
  readonly changeLink = input<string>('..');
  readonly isEditable = input<boolean>();

  combinedRegulatedActivities = computed(() => {
    const originalArray = this.regulatedActivities();
    const currentArray = this.originalRegulatedActivities();

    return mergeDiffRegulatorActivities(originalArray, currentArray);
  });

  columns: GovukTableColumn[] = [
    { field: 'activity', header: 'Regulated activity', widthClass: 'govuk-!-width-one-third' },
    { field: 'capacityAndUnit', header: 'Capacity', widthClass: 'govuk-!-width-one-third' },
    { field: 'type', header: 'Greenhouse gas', widthClass: 'govuk-!-width-one-third' },
    { field: 'change', header: '', widthClass: 'govuk-input--width-2' },
  ];
}
