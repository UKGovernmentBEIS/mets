import { GovukTableColumn } from 'govuk-components';

import { EmissionSummary } from 'pmrv-api';

export const emissionSummariesColumns: GovukTableColumn<EmissionSummary>[] = [
  { field: 'sourceStream', header: 'Source stream', widthClass: 'govuk-!-width-one-quarter' },
  { field: 'emissionSources', header: 'Emission sources', widthClass: 'govuk-!-width-one-quarter' },
  { field: 'emissionPoints', header: 'Emission points', widthClass: 'govuk-!-width-one-quarter' },
  { field: 'regulatedActivity', header: 'Regulated activity', widthClass: 'govuk-!-width-one-quarter' },
];

export const editColumns: GovukTableColumn[] = [
  { field: 'actions', header: 'Actions', hiddenHeader: true, widthClass: 'app-column-width-5-per' },
];
