import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { combineLatest, first, map, switchMap } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { SharedModule } from '@shared/shared.module';

@Component({
  selector: 'app-permit-measurement-device-delete',
  imports: [SharedModule, RouterLink],
  template: `
    <div class="govuk-grid-row">
      <div class="govuk-grid-column-three-quarters">
        <ng-container *ngIf="measurementDevice$ | async as measurementDevice">
          <app-page-heading size="xl">
            Are you sure you want to delete
            <span class="nowrap">'{{ measurementDevice.reference }}' ?</span>
          </app-page-heading>

          <p class="govuk-body">Any reference to this item will be removed from your application.</p>

          <div class="govuk-button-group">
            <button (click)="delete()" appPendingButton govukWarnButton type="button">Yes, delete</button>
            <a govukLink routerLink="../..">Cancel</a>
          </div>
        </ng-container>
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
export class PermitMeasurementDeviceDeleteComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(PermitApplicationStore<PermitApplicationState>);

  measurementDevice$ = combineLatest([this.store.getTask('measurementDevicesOrMethods'), this.route.paramMap]).pipe(
    map(([measurementDevices, paramMap]) =>
      measurementDevices.find((measurementDevice) => measurementDevice.id === paramMap.get('deviceId')),
    ),
  );

  delete(): void {
    this.store
      .getTask('measurementDevicesOrMethods')
      .pipe(
        first(),
        switchMap((measurementDevicesOrMethods) =>
          this.store.postTask(
            'measurementDevicesOrMethods',
            measurementDevicesOrMethods.filter((device) => device.id !== this.route.snapshot.paramMap.get('deviceId')),
            false,
          ),
        ),
      )
      .subscribe(() => this.router.navigate(['../..'], { relativeTo: this.route }));
  }
}
