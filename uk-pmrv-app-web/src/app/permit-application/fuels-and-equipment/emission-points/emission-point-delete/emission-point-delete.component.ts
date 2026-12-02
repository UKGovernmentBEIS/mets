import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap, withLatestFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

@Component({
  selector: 'app-permit-emission-point-delete',
  imports: [SharedModule],
  template: `
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-three-quarters">
        <app-emission-point-delete-template
          (delete)="onDelete()"
          [emissionPoint]="emissionPoint$ | async"></app-emission-point-delete-template>
      </div>
    </div>
  `,
  styles: `
    .nowrap {
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionPointDeleteComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  emissionPoint$ = combineLatest([this.store.getTask('emissionPoints'), this.route.paramMap]).pipe(
    map(([emissionPoints, paramMap]) =>
      emissionPoints.find((emissionPoint) => emissionPoint.id === paramMap.get('emissionPointId')),
    ),
  );

  onDelete(): void {
    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => paramMap.get('emissionPointId')),
        withLatestFrom(this.store, this.route.data),
        switchMap(([pointId, state, data]) =>
          this.store.postCategoryTask(data.permitTask, {
            ...state,
            permit: {
              ...state.permit,
              emissionPoints: state.permit.emissionPoints.filter((item) => item.id !== pointId),
              emissionSummaries: state.permit.emissionSummaries.map((summary) => ({
                ...summary,
                emissionPoints:
                  summary.emissionPoints.length > 1
                    ? summary.emissionPoints.filter((summaryPointId) => summaryPointId !== pointId)
                    : summary.emissionPoints,
              })),
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              emissionPoints: [false],
            },
          }),
        ),
      )
      .subscribe(() => this.router.navigate(['../..'], { relativeTo: this.route }));
  }
}
