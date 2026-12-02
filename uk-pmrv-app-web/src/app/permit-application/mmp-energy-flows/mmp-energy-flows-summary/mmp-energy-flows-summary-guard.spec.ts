import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mockState, mockStateBuild } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, ActivatedRouteStub } from '../../../../testing';
import { energyFlowsDigitizedPlan } from '../testing/energy-flows-testing.mock';
import { MMPEnergyFlowsSummaryGuard } from './mmp-energy-flows-summary-guard';

describe('MMPEnergyFlowsSummaryGuard', () => {
  let guard: MMPEnergyFlowsSummaryGuard;
  let router: Router;
  let store: PermitApplicationStore<PermitApplicationState>;
  const route = new ActivatedRouteStub({ subInstallationNo: '0' }, {}, { permitTask: 'monitoringMethodologyPlans' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        MMPEnergyFlowsSummaryGuard,
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: {} },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });

    guard = TestBed.inject(MMPEnergyFlowsSummaryGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitIssuanceStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should not activate if data model is complete', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringMethodologyPlans: {
            exist: true,
            plans: ['e227ea8a-778b-4208-9545-e108ea66c113'],
            digitizedPlan: {
              energyFlows: energyFlowsDigitizedPlan.energyFlows,
            },
          },
        },
        {
          ...mockState.permitSectionsCompleted,
          monitoringMethodologyPlans: [true],
          mmpEnergyFlows: [false],
        },
      ),
    );
    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '1',
      index: '0',
    });
    Object.defineProperty(route0, 'data', {
      value: {
        permitTask: 'monitoringMethodologyPlans',
      },
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('1', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);
  });

  it('should activate if  data model is wrong', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringMethodologyPlans: {
            exist: true,
            plans: ['e227ea8a-778b-4208-9545-e108ea66c113'],
            digitizedPlan: {
              energyFlows: {
                fuelInputFlows: energyFlowsDigitizedPlan.energyFlows.fuelInputFlows,
              },
            },
          },
        },
        {
          ...mockState.permitSectionsCompleted,
          monitoringMethodologyPlans: [true],
          mmpEnergyFlows: [false],
        },
      ),
    );

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '1',
      index: '0',
    });

    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('1', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      router.parseUrl('/permit-issuance/1/mmp-energy-flows'),
    );
  });
});
