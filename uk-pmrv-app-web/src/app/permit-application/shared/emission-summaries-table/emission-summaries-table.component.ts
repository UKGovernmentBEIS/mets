import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { RouterLink } from '@angular/router';

import {
  editColumns,
  emissionSummariesColumns,
} from '@permit-application/fuels-and-equipment/emission-summaries/emission-summaries';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mergeDiffArray } from '@shared/html-diff/merge-diff-array';
import { RegulatedActivityTypePipe } from '@shared/pipes/regulated-activity-type.pipe';
import { SourceStreamDescriptionPipe } from '@shared/pipes/source-streams-description.pipe';
import { SharedModule } from '@shared/shared.module';

import { GovukTableColumn } from 'govuk-components';

import { EmissionPoint, EmissionSource, EmissionSummary, RegulatedActivity, SourceStream } from 'pmrv-api';

import { SharedPermitModule } from '../shared-permit.module';

const sourceStreamDescriptionPipe = new SourceStreamDescriptionPipe();
const regulatedActivityTypePipe = new RegulatedActivityTypePipe();

const resolveSourceStreamText = (sourceStreams: SourceStream[], id: string): string => {
  const sourceStream = sourceStreams?.find((stream) => stream.id === id);
  return sourceStream ? `${sourceStream.reference} ${sourceStreamDescriptionPipe.transform(sourceStream)}` : '';
};

const resolveEmissionSourcesText = (emissionSources: EmissionSource[], id: string): string => {
  const source = emissionSources?.find((source) => source.id === id);
  return source ? `${source.reference} ${source.description}` : '';
};

const resolveEmissionPointsText = (emissionPoints: EmissionPoint[], id: string): string => {
  const point = emissionPoints?.find((point) => point.id === id);
  return point ? `${point.reference} ${point.description}` : '';
};

const resolveRegulatedActivityText = (regulatedActivities: RegulatedActivity[], row: EmissionSummary): string => {
  if (!row) return '';
  if (row.excludedRegulatedActivity) {
    return regulatedActivityTypePipe.transform('excludedRegulatedActivity');
  }
  const regulatedActivity = regulatedActivities?.find((activity) => activity.id === row.regulatedActivity);
  return regulatedActivity ? regulatedActivityTypePipe.transform(regulatedActivity.type) : '';
};

@Component({
  selector: 'app-permit-emission-summaries-table',
  imports: [RouterLink, SharedModule, SharedPermitModule],
  templateUrl: './emission-summaries-table.component.html',
  styleUrl: './emission-summaries-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSummariesTableComponent {
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  readonly data = input.required<Array<EmissionSummary>>();
  readonly originalData = input<Array<EmissionSummary>>();
  readonly isEditable = input.required<boolean>();
  readonly form = input<UntypedFormGroup>();
  readonly changeLinkParentPath = input('./');

  emissionSummariesColumns: GovukTableColumn[] = [...emissionSummariesColumns, ...editColumns];

  private readonly sourceStreams = toSignal(this.store.getTask('sourceStreams'));
  private readonly originalSourceStreams = toSignal(this.store.getOriginalTask('sourceStreams'));
  private readonly emissionSources = toSignal(this.store.getTask('emissionSources'));
  private readonly originalEmissionSources = toSignal(this.store.getOriginalTask('emissionSources'));
  private readonly emissionPoints = toSignal(this.store.getTask('emissionPoints'));
  private readonly originalEmissionPoints = toSignal(this.store.getOriginalTask('emissionPoints'));
  private readonly regulatedActivities = toSignal(this.store.getTask('regulatedActivities'));
  private readonly originalRegulatedActivities = toSignal(this.store.getOriginalTask('regulatedActivities'));

  readonly combinedData = computed(() => {
    const data = this.data() ?? [];
    const originalData = this.originalData();

    // No previous data supplied (e.g. the standalone emission summaries page, not a
    // variation review): render every row as unchanged so nothing is highlighted.
    if (originalData == null) {
      return data.map((item) => ({ current: item, previous: item }));
    }

    return mergeDiffArray<EmissionSummary>(data, originalData);
  });

  sourceStreamText(row?: EmissionSummary): string {
    return row ? resolveSourceStreamText(this.sourceStreams(), row.sourceStream) : '';
  }

  originalSourceStreamText(row?: EmissionSummary): string {
    if (this.originalData() == null) {
      return this.sourceStreamText(row);
    }
    return row ? resolveSourceStreamText(this.originalSourceStreams(), row.sourceStream) : '';
  }

  emissionSourcesText(id?: string): string {
    return id ? resolveEmissionSourcesText(this.emissionSources(), id) : '';
  }

  originalEmissionSourcesText(id?: string): string {
    if (this.originalData() == null) {
      return this.emissionSourcesText(id);
    }
    return id ? resolveEmissionSourcesText(this.originalEmissionSources(), id) : '';
  }

  readonly combinedEmissionSources = computed(() => {
    const combinedData = this.combinedData();
    const combinedEmissionSources = combinedData?.map((row) =>
      mergeDiffArray<string>(row?.current?.emissionSources, row.previous?.emissionSources),
    );

    return combinedEmissionSources;
  });

  emissionPointsText(id?: string): string {
    return id ? resolveEmissionPointsText(this.emissionPoints(), id) : '';
  }

  originalEmissionPointsText(id?: string): string {
    if (this.originalData() == null) {
      return this.emissionPointsText(id);
    }
    return id ? resolveEmissionPointsText(this.originalEmissionPoints(), id) : '';
  }

  readonly combinedEmissionPoints = computed(() => {
    const combinedData = this.combinedData();
    const combinedEmissionPoints = combinedData?.map((row) =>
      mergeDiffArray<string>(row?.current?.emissionPoints, row.previous?.emissionPoints),
    );

    return combinedEmissionPoints;
  });

  regulatedActivityText(row?: EmissionSummary): string {
    return resolveRegulatedActivityText(this.regulatedActivities(), row);
  }

  originalRegulatedActivityText(row?: EmissionSummary): string {
    if (this.originalData() == null) {
      return this.regulatedActivityText(row);
    }
    return resolveRegulatedActivityText(this.originalRegulatedActivities(), row);
  }
}
