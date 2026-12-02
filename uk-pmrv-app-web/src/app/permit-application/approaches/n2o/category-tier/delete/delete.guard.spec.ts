import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, mockClass } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { mockState, mockStateBuild } from '../../../../testing/mock-state';
import { DeleteGuard } from './delete.guard';

describe('DeleteGuard', () => {
  let guard: DeleteGuard;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        DeleteGuard,
        { provide: TasksService, useValue: mockClass(TasksService) },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(DeleteGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate delete source stream category', async () => {
    store.setState(mockState);
    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '0',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);
  });

  it('should redirect to n2o view', async () => {
    store.setState(mockState);

    const route1 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '1',
    });
    Object.defineProperty(route1, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route1))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/nitrous-oxide'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          MEASUREMENT_N2O: {},
        },
      }),
    });

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '0',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/nitrous-oxide'),
    );
  });
});
