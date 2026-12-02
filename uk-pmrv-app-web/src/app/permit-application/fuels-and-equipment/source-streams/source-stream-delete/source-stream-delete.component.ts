import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { combineLatest, first, map, switchMap, withLatestFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

@Component({
  selector: 'app-permit-source-stream-delete',
  imports: [SharedModule],
  template: `
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-three-quarters">
        <app-source-stream-delete-template
          (delete)="onDelete()"
          [sourceStream]="sourceStream$ | async"></app-source-stream-delete-template>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitSourceStreamDeleteComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  sourceStream$ = combineLatest([this.store.getTask('sourceStreams'), this.route.paramMap]).pipe(
    map(([sourceStreams, paramMap]) =>
      sourceStreams.find((sourceStream) => sourceStream.id === paramMap.get('streamId')),
    ),
  );

  onDelete(): void {
    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => paramMap.get('streamId')),
        withLatestFrom(this.store.getTask('sourceStreams')),
        switchMap(([streamId, sourceStreams]) =>
          this.store.postTask(
            'sourceStreams',
            sourceStreams.filter((stream) => stream.id !== streamId),
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['../..'], { relativeTo: this.route }));
  }
}
