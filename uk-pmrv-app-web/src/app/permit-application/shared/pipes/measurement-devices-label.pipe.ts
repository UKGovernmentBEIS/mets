import { Pipe, PipeTransform } from '@angular/core';

import { map, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { MeasurementDevicesTypePipe } from './measurement-devices-type.pipe';

@Pipe({
  name: 'measurementDevicesLabel',
})
export class MeasurementDevicesLabelPipe implements PipeTransform {
  constructor(private readonly store: PermitApplicationStore<PermitApplicationState>) {}

  transform(deviceId: string): Observable<unknown> {
    const measurementDevicesType = new MeasurementDevicesTypePipe();

    return this.store.getTask('measurementDevicesOrMethods').pipe(
      map((devices) => devices.find((device) => device.id === deviceId)),
      map((device) =>
        device
          ? `${device.reference}, ${measurementDevicesType.transform(device.type)} ${
              device.uncertaintySpecified ? `, Specified uncertainty ±${device.specifiedUncertaintyPercentage}` : ''
            }`
          : null,
      ),
    );
  }
}
