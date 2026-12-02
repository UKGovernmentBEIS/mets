import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';

import { lastValueFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, ActivatedRouteStub } from '../../../../../testing';
import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../testing/mock-permit-apply-action';
import { mockState } from '../../../testing/mock-state';
import { EmissionSourceDetailsGuard } from './emission-source-details.guard';

describe('EmissionSourceDetailsGuard', () => {
  let guard: EmissionSourceDetailsGuard;
  let router: Router;
  const route = new ActivatedRouteStub({});
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EmissionSourceDetailsGuard,
        { provide: TasksService, useValue: {} },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        { provide: ActivatedRoute, useValue: route },
      ],
    });

    guard = TestBed.inject(EmissionSourceDetailsGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitIssuanceStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should redirect to task list if no data available', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({} as any);

    store.setState(mockState);

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '23',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('23', {})] }],
    });

    await expect(lastValueFrom(guard.canActivate(route0))).resolves.toEqual(
      router.parseUrl('/permit-issuance/23/fuels-and-equipment/emission-sources'),
    );

    const route1 = new ActivatedRouteSnapshotStub({
      taskId: '23',
      sourceId: 'unknown',
    });
    Object.defineProperty(route1, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('23', {})] }],
    });

    await expect(lastValueFrom(guard.canActivate(route1))).resolves.toEqual(
      router.parseUrl('/permit-issuance/23/fuels-and-equipment/emission-sources'),
    );
  });

  it('should activate if data exist', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({} as any);

    store.setState(mockState);

    const route1 = new ActivatedRouteSnapshotStub({
      taskId: '23',
      sourceId: mockPermitApplyPayload.permit.emissionSources[0].id,
    });
    Object.defineProperty(route1, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('23', {})] }],
    });

    await expect(lastValueFrom(guard.canActivate(route1))).resolves.toBeTruthy();

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '23',
      sourceId: 'unknown',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('23', {})] }],
    });

    await expect(lastValueFrom(guard.canActivate(route0))).resolves.toEqual(
      router.parseUrl('/permit-issuance/23/fuels-and-equipment/emission-sources'),
    );
  });
});
