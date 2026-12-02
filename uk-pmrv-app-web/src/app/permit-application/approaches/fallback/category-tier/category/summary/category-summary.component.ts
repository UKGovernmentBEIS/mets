import { ChangeDetectionStrategy, Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitVariationState } from '@permit-variation/store/permit-variation.state';
import { SharedModule } from '@shared/shared.module';

import {
  FallbackMonitoringApproach,
  FallbackSourceStreamCategory,
  FallbackSourceStreamCategoryAppliedTier,
} from 'pmrv-api';

import { PermitApplicationState } from '../../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../../store/permit-application.store';
import { CategorySummaryOverviewComponent } from './category-summary-overview.component';

interface ViewModel {
  isEditable: boolean;
  isCompleted: boolean;
  sourceStreamCategory: FallbackSourceStreamCategory;
  originalSourceStreamCategory: FallbackSourceStreamCategory;
}

@Component({
  selector: 'app-category-summary',
  imports: [SharedModule, SharedPermitModule, CategorySummaryOverviewComponent, RouterLink],
  templateUrl: './category-summary.component.html',
  styles: `
    app-page-heading button {
      float: right;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategorySummaryComponent {
  notification = this.router.getCurrentNavigation()?.extras.state?.notification;
  index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));
  index = toSignal(this.index$);
  isCompleted$ = this.index$.pipe(
    map((index) => this.store.getState()?.permitSectionsCompleted?.FALLBACK_Category?.[index]),
  );

  private readonly isEditable = toSignal(this.store.isEditable$);
  private readonly state = toSignal(this.store.pipe());

  constructor(
    readonly store: PermitApplicationStore<PermitApplicationState & PermitVariationState>,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  readonly vm: Signal<ViewModel> = computed(() => {
    const isEditable = this.isEditable();
    const state = this.state();
    const {
      permit: { monitoringApproaches },
      originalPermitContainer: { permit: { monitoringApproaches: originalMonitoringApproaches } = {} } = {},
    } = state;
    const isCompleted = this.store.getState()?.permitSectionsCompleted?.FALLBACK_Category?.[this.index()];

    const sourceStreamCategory = (monitoringApproaches?.FALLBACK as FallbackMonitoringApproach)
      ?.sourceStreamCategoryAppliedTiers?.[this.index()]?.sourceStreamCategory;
    const originalSourceStreamCategory = (originalMonitoringApproaches?.FALLBACK as FallbackMonitoringApproach)
      ?.sourceStreamCategoryAppliedTiers?.[this.index()]?.sourceStreamCategory;
    return {
      isEditable,
      sourceStreamCategory,
      originalSourceStreamCategory,
      isCompleted,
    };
  });

  onSubmit(): void {
    combineLatest([
      this.index$,
      this.store.findTask<FallbackSourceStreamCategoryAppliedTier[]>(
        'monitoringApproaches.FALLBACK.sourceStreamCategoryAppliedTiers',
      ),
      this.store,
      this.route.data,
    ])
      .pipe(
        first(),
        switchMap(([index, tiers, state, data]) => {
          return this.store
            .postCategoryTask(data.taskKey, {
              ...state,
              permitSectionsCompleted: {
                ...state.permitSectionsCompleted,
                FALLBACK_Category:
                  tiers && tiers[index]
                    ? state.permitSectionsCompleted.FALLBACK_Category.map((item, idx) => (index === idx ? true : item))
                    : [...(state.permitSectionsCompleted.FALLBACK_Category ?? []), true],
              },
            })
            .pipe(
              switchMap(() =>
                this.store.patchTask(
                  'FALLBACK',
                  null,
                  tiers && tiers[index]
                    ? state.permitSectionsCompleted.FALLBACK_Category.map((item, idx) => (index === idx ? true : item))
                    : [...(state.permitSectionsCompleted.FALLBACK_Category ?? []), true],
                  'FALLBACK_Category',
                ),
              ),
            );
        }),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() =>
        this.router.navigate(['../../../../'], { relativeTo: this.route, state: { notification: true } }),
      );
  }

  private readonly pendingRequest = inject(PendingRequestService);
}
