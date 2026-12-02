import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { first, map, switchMap, withLatestFrom } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { SourceStreamCategoryNamePipe } from '@permit-application/shared/pipes/source-stream-category-name.pipe';
import {
  getPermitSectionsCompletedGroupStatusForReview,
  reviewRequestTaskTypes,
} from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';

import { ButtonDirective, LinkDirective } from 'govuk-components';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

@Component({
  selector: 'app-permit-calculation-category-tier-delete',
  imports: [AsyncPipe, ButtonDirective, LinkDirective, PageHeadingComponent, RouterLink, SourceStreamCategoryNamePipe],
  template: `
    <app-page-heading size="xl">
      Are you sure you want to delete
      <span class="nowrap">‘{{ index$ | async | sourceStreamCategoryName: 'CALCULATION_CO2' | async }}’?</span>
    </app-page-heading>

    <p class="govuk-body">All the information within this source stream category will be deleted.</p>

    <div class="govuk-button-group">
      <button type="button" appPendingButton (click)="delete()" govukWarnButton>Yes, delete</button>
      <a routerLink=".." govukLink>Cancel</a>
    </div>
  `,
  styles: `
    .nowrap {
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationCategoryTierDeleteComponent implements PendingRequest {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  readonly pendingRequest = inject(PendingRequestService);

  index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));

  delete(): void {
    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => Number(paramMap.get('index'))),
        withLatestFrom(this.store, this.route.data),
        switchMap(([index, state, data]) => {
          const isReviewTask = reviewRequestTaskTypes.includes(state.requestTaskType);
          const permitSectionsCompleted = {
            ...state.permitSectionsCompleted,
            CALCULATION_CO2_Category: state.permitSectionsCompleted.CALCULATION_CO2_Category?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Emission_Factor: state.permitSectionsCompleted.CALCULATION_CO2_Emission_Factor?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Biomass_Fraction: state.permitSectionsCompleted.CALCULATION_CO2_Biomass_Fraction?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Carbon_Content: state.permitSectionsCompleted.CALCULATION_CO2_Carbon_Content?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Oxidation_Factor: state.permitSectionsCompleted.CALCULATION_CO2_Oxidation_Factor?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Calorific: state.permitSectionsCompleted.CALCULATION_CO2_Calorific?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Conversion_Factor: state.permitSectionsCompleted.CALCULATION_CO2_Conversion_Factor?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Activity_Data: state.permitSectionsCompleted.CALCULATION_CO2_Activity_Data?.filter(
              (_, i) => i !== index,
            ),
            CALCULATION_CO2_Category_Tier: state.permitSectionsCompleted.CALCULATION_CO2_Category_Tier?.filter(
              (_, i) => i !== index,
            ),
          };

          return this.store.postCategoryTask(data.taskKey, {
            ...state,
            permit: {
              ...state.permit,
              monitoringApproaches: {
                ...state.permit.monitoringApproaches,
                CALCULATION_CO2: {
                  ...state.permit.monitoringApproaches.CALCULATION_CO2,
                  sourceStreamCategoryAppliedTiers:
                    (state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
                      .sourceStreamCategoryAppliedTiers.length > 1
                      ? (
                          state.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
                        ).sourceStreamCategoryAppliedTiers.filter((_, i) => i !== index)
                      : null,
                } as CalculationOfCO2MonitoringApproach,
              },
            },
            permitSectionsCompleted: {
              ...permitSectionsCompleted,
              ...(isReviewTask
                ? {
                    CALCULATION_CO2: [getPermitSectionsCompletedGroupStatusForReview('CALCULATION_CO2', state)],
                  }
                : null),
            },
          });
        }),
        switchMap(() => this.store),
        first(),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate(['../../../'], { relativeTo: this.route }));
  }
}
