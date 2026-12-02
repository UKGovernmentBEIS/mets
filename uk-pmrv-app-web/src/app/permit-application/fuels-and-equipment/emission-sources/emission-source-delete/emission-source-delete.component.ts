import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap, withLatestFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

@Component({
  selector: 'app-permit-emission-source-delete',
  imports: [SharedModule],
  template: `
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-three-quarters">
        <app-emission-source-delete-template
          [emissionSource]="emissionSource$ | async"
          (delete)="delete()"></app-emission-source-delete-template>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSourceDeleteComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  emissionSource$ = combineLatest([this.store.getTask('emissionSources'), this.route.paramMap]).pipe(
    map(([emissionSources, paramMap]) => emissionSources.find((source) => source.id === paramMap.get('sourceId'))),
  );

  delete(): void {
    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => paramMap.get('sourceId')),
        withLatestFrom(this.store, this.route.data),
        switchMap(([sourceId, state, data]) => {
          return this.store.postCategoryTask(data.permitTask, {
            ...state,
            permit: {
              ...state.permit,
              emissionSources: state.permit.emissionSources.filter((item) => item.id !== sourceId),
              emissionSummaries: state.permit.emissionSummaries.map((summary) => ({
                ...summary,
                emissionSources:
                  summary.emissionSources.length > 1
                    ? summary.emissionSources.filter((summarySourceId) => summarySourceId !== sourceId)
                    : summary.emissionSources,
              })),
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              emissionSources: [false],
            },
          });
        }),
      )
      .subscribe(() => this.router.navigate(['../..'], { relativeTo: this.route }));
  }
}
