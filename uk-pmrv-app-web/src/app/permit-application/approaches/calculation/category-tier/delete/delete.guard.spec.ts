import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment } from '@angular/router';

import { firstValueFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { ActivatedRouteSnapshotStub } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { mockState, mockStateBuild } from '../../../../testing/mock-state';
import { PermitCalculationCategoryTierDeleteGuard } from './delete.guard';

describe('DeleteGuard', () => {
  let guard: PermitCalculationCategoryTierDeleteGuard;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PermitCalculationCategoryTierDeleteGuard,
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });

    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(PermitCalculationCategoryTierDeleteGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate delete source stream category', async () => {
    store.setState(mockState);
    const route = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '0',
    });

    Object.defineProperty(route, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route))).resolves.toEqual(true);
  });

  it('should redirect to CALCULATION_CO2 view', async () => {
    store.setState(mockState);

    const route1 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '1',
    });

    Object.defineProperty(route1, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route1))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/calculation'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_CO2: {},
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
      TestBed.inject(Router).parseUrl('/permit-issuance/237/calculation'),
    );
  });
});
