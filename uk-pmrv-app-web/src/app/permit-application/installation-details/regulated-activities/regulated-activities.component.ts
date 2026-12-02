import { ChangeDetectionStrategy, Component, computed, inject, OnInit, Signal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { BehaviorSubject, first, map, takeUntil } from 'rxjs';

import { DestroySubject } from '@core/services/destroy-subject.service';
import { getPermitWizardStep } from '@permit-application/shared/utils';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import {
  activityGroupMap,
  activityHintMap,
  formGroupOptions,
  RegulatedActivitiesFormGroup,
  unitOptions,
} from '@shared/components/regulated-activities/regulated-activities-form-options';

import { RegulatedActivity } from 'pmrv-api';

import { PendingRequestService } from '../../../core/guards/pending-request.service';
import { PendingRequest } from '../../../core/interfaces/pending-request.interface';
import { originalOrder } from '../../../shared/keyvalue-order';
import { IdGeneratorService } from '../../../shared/services/id-generator.service';
import { PERMIT_TASK_FORM } from '../../shared/permit-task-form.token';
import { regulatedActivitiesFormProvider } from './regulated-activities-form.provider';

@Component({
  selector: 'app-permit-installation-details-regulated-activities',
  standalone: false,
  templateUrl: './regulated-activities.component.html',
  providers: [DestroySubject, regulatedActivitiesFormProvider, IdGeneratorService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApplicationInstallationDetailsRegulatedActivitiesComponent implements PendingRequest, OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly destroy$ = inject(DestroySubject);
  private readonly idGeneratorService = inject(IdGeneratorService);
  private readonly changing = this.router.currentNavigation()?.extras?.state?.changing;
  private readonly stateFeatures = toSignal(this.store.pipe(map((state) => state.features)));

  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);
  readonly pendingRequest = inject(PendingRequestService);
  readonly originalOrder = originalOrder;
  readonly isEditable = toSignal(this.store.isEditable$);

  activityGroups: Signal<{
    [K in keyof RegulatedActivitiesFormGroup]: RegulatedActivity['type'][];
  }> = computed(() => {
    const features = this.stateFeatures();

    const groupOptions = formGroupOptions;

    if (!features?.['wastePermitEnabled']) {
      if (groupOptions.WASTE_GROUP) {
        delete groupOptions.WASTE_GROUP;
      }
    }

    return groupOptions;
  });

  uncheckedRegulatedActivities: RegulatedActivity[];
  isDeleteConfirmationDisplayed$ = new BehaviorSubject<boolean>(false);
  activityGroupMap = activityGroupMap;
  unitOptions = unitOptions;
  activityHintMap = activityHintMap;
  hideUpstream = signal(false);

  private newRegulatedActivities: RegulatedActivity[];

  ngOnInit(): void {
    this.form
      .get('COMBUSTION_GROUP')
      .valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((groupValue: RegulatedActivitiesFormGroup['COMBUSTION_GROUP']) => {
        if (!groupValue?.includes('COMBUSTION')) {
          this.hideUpstream.set(true);
          if (groupValue?.includes('UPSTREAM_GHG_REMOVAL')) {
            this.form.get('COMBUSTION_GROUP').patchValue(null);
          }
        } else {
          this.hideUpstream.set(false);
        }
      });
    this.form.get('COMBUSTION_GROUP').updateValueAndValidity();
  }

  onSubmit(): void {
    this.store
      .getTask('regulatedActivities')
      .pipe(
        first(),
        map((regulatedActivities) => {
          this.newRegulatedActivities = this.mapToStore(regulatedActivities);
          this.uncheckedRegulatedActivities = regulatedActivities.filter((currentRegAct) =>
            this.newRegulatedActivities.every((newRegAct) => newRegAct.type !== currentRegAct.type),
          );

          if (this.uncheckedRegulatedActivities.length === 0) {
            this.confirmSubmit();
          } else {
            this.isDeleteConfirmationDisplayed$.next(true);
          }
        }),
      )
      .subscribe();
  }

  confirmSubmit(): void {
    const { next } = getPermitWizardStep('installation-details', 'regulated-activities', this.changing);

    this.store
      .postTask('regulatedActivities', this.newRegulatedActivities, true)
      .pipe(this.pendingRequest.trackRequest())
      .subscribe(() => this.router.navigate([next], { relativeTo: this.route, state: { notification: true } }));
  }

  private mapToStore(regulatedActivities: RegulatedActivity[]): RegulatedActivity[] {
    return Object.entries<RegulatedActivity['type'][]>(this.form.value)
      .filter(([key, value]) => key.endsWith('_GROUP') && value?.length > 0)
      .map(([, value]) => value)
      .reduce(
        (result: RegulatedActivity[], types) => [
          ...result,
          ...types.map((type) => {
            const capacity = this.form.value[`${type}_CAPACITY`];
            const capacityUnit = this.form.value[`${type}_CAPACITY_UNIT`];
            const id =
              regulatedActivities.find((activity) => activity.type === type)?.id ??
              this.idGeneratorService.generateId();

            return {
              id,
              capacity,
              capacityUnit,
              type,
            } as RegulatedActivity;
          }),
        ],
        [],
      );
  }
}
