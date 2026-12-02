import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { first, map, switchMap, withLatestFrom } from 'rxjs';

import { PendingRequestService } from '@core/guards/pending-request.service';
import { PendingRequest } from '@core/interfaces/pending-request.interface';
import { EmissionPointCategoryNamePipe } from '@permit-application/shared/pipes/emission-point-category-name.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';

import { ButtonDirective, LinkDirective } from 'govuk-components';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

@Component({
  selector: 'app-permit-measurement-category-tier-delete',
  imports: [AsyncPipe, ButtonDirective, EmissionPointCategoryNamePipe, LinkDirective, PageHeadingComponent, RouterLink],
  templateUrl: './delete.component.html',
  styles: `
    .nowrap {
      white-space: nowrap;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementCategoryTierDeleteComponent implements PendingRequest {
  index$ = this.route.paramMap.pipe(map((paramMap) => Number(paramMap.get('index'))));

  constructor(
    readonly pendingRequest: PendingRequestService,
    private readonly store: PermitApplicationStore<PermitApplicationState>,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  delete(): void {
    this.route.paramMap
      .pipe(
        first(),
        map((paramMap) => Number(paramMap.get('index'))),
        withLatestFrom(this.store, this.route.data),
        switchMap(([index, state, data]) =>
          this.store.postCategoryTask(data.taskKey, {
            ...state,
            permit: {
              ...state.permit,
              monitoringApproaches: {
                ...state.permit.monitoringApproaches,
                MEASUREMENT_CO2: {
                  ...state.permit.monitoringApproaches.MEASUREMENT_CO2,
                  emissionPointCategoryAppliedTiers:
                    (state.permit.monitoringApproaches.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
                      .emissionPointCategoryAppliedTiers.length > 1
                      ? (
                          state.permit.monitoringApproaches.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach
                        ).emissionPointCategoryAppliedTiers.filter((_, i) => i !== index)
                      : null,
                } as MeasurementOfCO2MonitoringApproach,
              },
            },
            permitSectionsCompleted: {
              ...state.permitSectionsCompleted,
              MEASUREMENT_CO2_Category: state.permitSectionsCompleted.MEASUREMENT_CO2_Category?.filter(
                (_, i) => i !== index,
              ),
              MEASUREMENT_CO2_Measured_Emissions:
                state.permitSectionsCompleted.MEASUREMENT_CO2_Measured_Emissions?.filter((_, i) => i !== index),
              MEASUREMENT_CO2_Applied_Standard: state.permitSectionsCompleted.MEASUREMENT_CO2_Applied_Standard?.filter(
                (_, i) => i !== index,
              ),
              MEASUREMENT_CO2_Biomass_Fraction: state.permitSectionsCompleted.MEASUREMENT_CO2_Biomass_Fraction?.filter(
                (_, i) => i !== index,
              ),
              MEASUREMENT_CO2_Category_Tier: state.permitSectionsCompleted.MEASUREMENT_CO2_Category_Tier?.filter(
                (_, i) => i !== index,
              ),
            },
          }),
        ),
        switchMap(() => this.store),
        first(),
        this.pendingRequest.trackRequest(),
      )
      .subscribe(() => this.router.navigate(['../../../'], { relativeTo: this.route }));
  }
}
