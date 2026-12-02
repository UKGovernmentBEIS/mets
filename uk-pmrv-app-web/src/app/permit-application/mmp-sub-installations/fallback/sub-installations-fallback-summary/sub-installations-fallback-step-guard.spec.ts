import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import {
  mockDigitizedPlanAnnualFuelLevel,
  mockDigitizedPlanAnnualProcessLevel,
} from '@permit-application/mmp-sub-installations/testing/mock';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mockState, mockStateBuild } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, ActivatedRouteStub } from '../../../../../testing';
import { MMPSubInstallationsFallbackStepGuard } from './sub-installations-fallback-step-guard';

describe('MMPSubInstallationsFallbackStepGuard', () => {
  let guard: MMPSubInstallationsFallbackStepGuard;
  let router: Router;
  let store: PermitApplicationStore<PermitApplicationState>;
  const route = new ActivatedRouteStub({ subInstallationNo: '0' }, {}, { permitTask: 'monitoringMethodologyPlans' });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        MMPSubInstallationsFallbackStepGuard,
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: {} },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });

    guard = TestBed.inject(MMPSubInstallationsFallbackStepGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitIssuanceStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate if data model is not complete', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringMethodologyPlans: {
            exist: true,
            plans: ['e227ea8a-778b-4208-9545-e108ea66c113'],
            digitizedPlan: mockDigitizedPlanAnnualFuelLevel,
          },
        },
        {
          ...mockState.permitSectionsCompleted,
          monitoringMethodologyPlans: [true],
          MMP_SUB_INSTALLATION_Fallback_Approach: [false],
        },
      ),
    );

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '1',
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

  it('should activate and go to summary if data model is complete', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringMethodologyPlans: {
            exist: true,
            plans: ['e227ea8a-778b-4208-9545-e108ea66c113'],
            digitizedPlan: mockDigitizedPlanAnnualProcessLevel,
          },
        },
        {
          ...mockState.permitSectionsCompleted,
          monitoringMethodologyPlans: [true],
          MMP_SUB_INSTALLATION_Fallback_Approach: [false],
        },
      ),
    );

    const route0 = new ActivatedRouteSnapshotStub({
      taskId: '1',
    });
    Object.defineProperty(route0, 'pathFromRoot', {
      value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('1', {})] }],
    });

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      router.parseUrl('/permit-issuance/1/mmp-sub-installations/fallback/0/summary'),
    );
  });
});
