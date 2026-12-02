import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mockState, mockStateBuild } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';
import { ActivatedRouteSnapshotStub, mockClass } from '@testing';

import { TasksService } from 'pmrv-api';

import { TransferredN2ODetailsGuard } from './transferred-n2o-details.guard';

describe('TransferredCo2Guard', () => {
  let guard: TransferredN2ODetailsGuard;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        TransferredN2ODetailsGuard,
        { provide: TasksService, useValue: mockClass(TasksService) },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(TransferredN2ODetailsGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should return true', async () => {
    store.setState(mockState);

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          MEASUREMENT_N2O: {
            type: 'MEASUREMENT_N2O',
            emissionPointCategoryAppliedTiers: [
              {
                emissionPointCategory: {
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

    await expect(firstValueFrom(guard.canActivate(new ActivatedRouteSnapshotStub(route0)))).resolves.toEqual(true);
  });

  it('should return false and navigate to category page', async () => {
    store.setState(mockState);

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          MEASUREMENT_N2O: {
            type: 'MEASUREMENT_N2O',
            emissionPointCategoryAppliedTiers: [
              {
                emissionPointCategory: {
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
      TestBed.inject(Router).parseUrl('/permit-issuance/237/nitrous-oxide/category-tier/0/category'),
    );
  });
});
