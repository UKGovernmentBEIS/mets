import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { first, map, switchMap, takeUntil, tap } from 'rxjs';

import { ConfigStore } from '@core/config/config.store';
import { DestroySubject } from '@core/services/destroy-subject.service';
import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { MeasurementDevicesTypePipe } from '@permit-application/shared/pipes/measurement-devices-type.pipe';
import { reviewRequestTaskTypes } from '@permit-application/shared/utils/permit';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

import { MeasurementDeviceOrMethod } from 'pmrv-api';

import { PERMIT_TASK_FORM } from '../../../shared/permit-task-form.token';
import { measurementDevicesAddFormFactory, typeOptions } from './measurement-device-details-form.provider';

@Component({
  selector: 'app-permit-measurement-device-details',
  imports: [SharedModule, PermitTaskComponent, MeasurementDevicesTypePipe],
  templateUrl: './measurement-device-details.component.html',
  providers: [measurementDevicesAddFormFactory, DestroySubject],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitMeasurementDeviceDetailsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);
  private readonly configStore = inject(ConfigStore);
  private readonly destroy$ = inject(DestroySubject);
  readonly form = inject<UntypedFormGroup>(PERMIT_TASK_FORM);

  private readonly configFeatures$ = this.configStore.asObservable().pipe(map((state) => state.features));

  requestTaskType$ = this.store.pipe(map((response) => reviewRequestTaskTypes.includes(response.requestTaskType)));
  isEditing$ = this.store
    .getTask('measurementDevicesOrMethods')
    .pipe(
      map((measurementDevicesOrMethods) =>
        measurementDevicesOrMethods.some((item) => item.id === this.form.get('id').value),
      ),
    );
  typeOptions = typeOptions;

  ngOnInit(): void {
    this.configFeatures$
      .pipe(
        takeUntil(this.destroy$),
        tap((features) => {
          const wastePermitEnabled = features.wastePermitEnabled;

          this.typeOptions = typeOptions;

          if (!wastePermitEnabled) {
            this.typeOptions = this.typeOptions.filter((option) => option !== 'CRANE_WEIGHT');
          }
        }),
      )
      .subscribe();
  }

  get type(): string {
    return this.form.get('type').value;
  }

  onSubmit(): void {
    this.store
      .findTask<MeasurementDeviceOrMethod[]>('measurementDevicesOrMethods')
      .pipe(
        first(),
        switchMap((devices) =>
          this.store.postTask(
            'measurementDevicesOrMethods',
            devices.some((item) => item.id === this.form.value.id)
              ? devices.map((item) => (item.id === this.form.value.id ? this.form.value : item))
              : [...devices, this.form.value],
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['..'], { relativeTo: this.route }));
  }
}
