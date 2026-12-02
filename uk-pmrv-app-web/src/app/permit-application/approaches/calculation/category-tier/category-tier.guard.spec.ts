import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, mockClass } from '../../../../../testing';
import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { mockState, mockStateBuild } from '../../../testing/mock-state';
import { PermitCalculationCategoryTierGuard } from './category-tier.guard';

describe('CategoryTierGuard', () => {
  let guard: PermitCalculationCategoryTierGuard;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        PermitCalculationCategoryTierGuard,
        { provide: TasksService, useValue: mockClass(TasksService) },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(PermitCalculationCategoryTierGuard);
    jest.spyOn(TestBed.inject(Router), 'currentNavigation').mockReturnValue({ extras: {} } as any);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate source stream category view', async () => {
    store.setState(mockState);
    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '0',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_CO2: {},
        },
      }),
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);
  });

  it('should redirect to CALCULATION_CO2 view', async () => {
    store.setState(mockState);

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '2',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/calculation/category-tier/2'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_CO2: {},
          CALCULATION_CO2_Category: [false],
        },
      }),
    });

    const route1 = new ActivatedRouteSnapshotStub({
      taskId: '237',
      index: '1',
    });
    Object.defineProperty(route1, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route1))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/calculation/category-tier/1'),
    );
  });
});
