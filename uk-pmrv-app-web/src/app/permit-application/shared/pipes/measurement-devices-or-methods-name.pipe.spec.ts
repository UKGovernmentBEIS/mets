import { TestBed } from '@angular/core/testing';

import { mockClass } from '../../../../testing';
import { mockPermitApplyPayload } from '../../testing/mock-permit-apply-action';
import { MeasurementDeviceOrMethodNamePipe } from './measurement-devices-or-methods-name.pipe';
import { MeasurementDevicesTypePipe } from './measurement-devices-type.pipe';

describe('MeasurementDeviceOrMethodNamePipe', () => {
  let pipe: MeasurementDeviceOrMethodNamePipe;

  const measurementDevicesTypePipe = mockClass(MeasurementDevicesTypePipe);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MeasurementDeviceOrMethodNamePipe],
      providers: [{ provide: MeasurementDevicesTypePipe, useValue: measurementDevicesTypePipe }],
    });

    pipe = new MeasurementDeviceOrMethodNamePipe(measurementDevicesTypePipe);
  });

  it('should create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should transform measurement device', () => {
    measurementDevicesTypePipe.transform.mockReturnValueOnce('devices type');

    const mockedDevice = mockPermitApplyPayload.permit.measurementDevicesOrMethods[0];

    expect(pipe.transform(mockedDevice)).toEqual(
      `${mockedDevice.reference}, devices type, Specified uncertainty \u00b12.0%`,
    );

    expect(measurementDevicesTypePipe.transform).toHaveBeenCalledTimes(1);
    expect(measurementDevicesTypePipe.transform).toHaveBeenCalledWith(mockedDevice.type);
  });
});
