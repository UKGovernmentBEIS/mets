import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { first, map, switchMap, withLatestFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

@Component({
  selector: 'app-permit-emission-summary-delete',
  imports: [SharedModule, RouterLink],
  template: `
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-three-quarters">
        <app-page-heading size="xl">Are you sure you want to delete this emission summary?</app-page-heading>

        <p class="govuk-body">Any reference to this item will be removed from your application.</p>

        <div class="govuk-button-group">
          <button type="button" appPendingButton (click)="delete()" govukWarnButton>Yes, delete</button>
          <a routerLink="../.." govukLink>Cancel</a>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitEmissionSummaryDeleteComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  delete(): void {
    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => Number(paramMap.get('emissionSummaryIndex'))),
        withLatestFrom(this.store.getTask('emissionSummaries')),
        map(([index, emissionSummaries]) => emissionSummaries.filter((_, i) => i !== index)),
        switchMap((summaries) => this.store.postTask('emissionSummaries', summaries, false)),
      )
      .subscribe(() => this.router.navigate(['../..'], { relativeTo: this.route }));
  }
}
