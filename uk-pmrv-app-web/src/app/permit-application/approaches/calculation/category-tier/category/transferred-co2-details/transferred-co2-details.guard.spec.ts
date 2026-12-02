import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment } from '@angular/router';

import { firstValueFrom } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { mockState, mockStateBuild } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';
import { ActivatedRouteSnapshotStub, mockClass } from '@testing';

import { TasksService } from 'pmrv-api';

import { PermitCalculationTransferredCO2DetailsGuard } from './transferred-co2-details.guard';

describe('TransferredCo2Guard', () => {
  let guard: PermitCalculationTransferredCO2DetailsGuard;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PermitCalculationTransferredCO2DetailsGuard,
        { provide: TasksService, useValue: mockClass(TasksService) },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(PermitCalculationTransferredCO2DetailsGuard);
    jest.spyOn(TestBed.inject(Router), 'currentNavigation').mockReturnValue({ extras: {} } as any);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should return true', async () => {
    store.setState(mockState);

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_CO2: {
            type: 'CALCULATION_CO2',
            sourceStreamCategoryAppliedTiers: [
              {
                sourceStreamCategory: {
                  transfer: {
                    entryAccountingForTransfer: true,
                  },
                },
              },
            ],
          },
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
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);
  });

  it('should redirect to category page', async () => {
    store.setState(mockState);

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_CO2: {
            type: 'CALCULATION_CO2',
            sourceStreamCategoryAppliedTiers: [
              {
                sourceStreamCategory: {
                  transfer: {
                    entryAccountingForTransfer: false,
                  },
                },
              },
            ],
          },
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
      TestBed.inject(Router).parseUrl('/permit-issuance/237/calculation/category-tier/0/category'),
    );
  });
});
