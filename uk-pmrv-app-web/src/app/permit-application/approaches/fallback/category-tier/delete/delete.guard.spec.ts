import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, ActivatedRouteStub, mockClass } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { mockState, mockStateBuild } from '../../../../testing/mock-state';
import { DeleteGuard } from './delete.guard';

describe('DeleteGuard', () => {
  let guard: DeleteGuard;
  let store: PermitApplicationStore<PermitApplicationState>;
  let router: Router;
  const route = new ActivatedRouteStub({});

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
        { provide: ActivatedRoute, useValue: route },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(DeleteGuard);
    router = TestBed.inject(Router);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate delete source stream category', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({} as any);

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

  it('should redirect to fallback view', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({} as any);

    store.setState(mockState);

    const route1 = new ActivatedRouteSnapshotStub({
      taskId: '23',
      index: '1',
    });
    Object.defineProperty(route1, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('23', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route1))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/23/fall-back'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          FALLBACK: {},
        },
      }),
    });

    await expect(firstValueFrom(guard.canActivate(route1))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/23/fall-back'),
    );
  });
});
