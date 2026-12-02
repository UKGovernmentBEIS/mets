import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom, Observable } from 'rxjs';

import { ActivatedRouteSnapshotStub } from '@testing';

import { PFCSourceStreamCategory } from 'pmrv-api';

import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { mockStateBuild } from '../../../../testing/mock-state';
import { ActivityDataGuard } from './activity-data.guard';

describe('ActivityDataGuard', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let guard: ActivityDataGuard;
  let router: Router;

  const route0 = new ActivatedRouteSnapshotStub({
    taskId: '333',
    index: '0',
  });

  Object.defineProperty(route0, 'data', {
    value: { statusKey: 'CALCULATION_PFC_Activity_Data' },
  });

  Object.defineProperty(route0, 'pathFromRoot', {
    value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('333', {})] }],
  });

  const sourceStreamCategory = {
    sourceStream: '16236817394240.1574963093314663',
    emissionSources: ['16245246343280.27155194483385103'],
    emissionPoints: ['16236817394240.1574963093314663'],
    annualEmittedCO2Tonnes: '23.5',
    calculationMethod: 'OVERVOLTAGE',
    categoryType: 'MAJOR',
  } as PFCSourceStreamCategory;

  const activityData = {
    massBalanceApproachUsed: true,
    tier: 'TIER_4',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule],
      providers: [
        ActivityDataGuard,
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    guard = TestBed.inject(ActivityDataGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitApplicationStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate if task cannot start yet', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {
            sourceStreamCategoryAppliedTiers: [],
          },
        },
      }),
    );

    await expect(firstValueFrom(guard.canActivate(route0) as Observable<true | UrlTree>)).resolves.toEqual(true);
  });

  it('should activate if activity data does not exist', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringApproaches: {
            CALCULATION_PFC: {
              sourceStreamCategoryAppliedTiers: [
                {
                  sourceStreamCategory: sourceStreamCategory,
                },
              ],
            },
          },
        },
        {
          CALCULATION_PFC_Category: [true],
          CALCULATION_PFC_Activity_Data: [false],
        },
      ),
    );

    await expect(firstValueFrom(guard.canActivate(route0) as Observable<true | UrlTree>)).resolves.toEqual(true);
  });

  it('should activate if task is changing', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: true } } } as any);
    await expect(guard.canActivate(route0)).toEqual(true);
  });

  it('should redirect to answers page if task in progress', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringApproaches: {
            CALCULATION_PFC: {
              sourceStreamCategoryAppliedTiers: [
                {
                  sourceStreamCategory: sourceStreamCategory,
                  activityData: activityData,
                },
              ],
            },
          },
        },
        {
          CALCULATION_PFC_Category: [true],
          CALCULATION_PFC_Activity_Data: [false],
        },
      ),
    );

    await expect(firstValueFrom(guard.canActivate(route0) as Observable<true | UrlTree>)).resolves.toEqual(
      router.parseUrl(`/permit-issuance/333/pfc/category-tier/0/activity-data/answers`),
    );
  });

  it('should redirect to summary page if task completed', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringApproaches: {
            CALCULATION_PFC: {
              sourceStreamCategoryAppliedTiers: [
                {
                  sourceStreamCategory: sourceStreamCategory,
                  activityData: activityData,
                },
              ],
            },
          },
        },
        {
          CALCULATION_PFC_Category: [true],
          CALCULATION_PFC_Activity_Data: [true],
        },
      ),
    );

    await expect(firstValueFrom(guard.canActivate(route0) as Observable<true | UrlTree>)).resolves.toEqual(
      router.parseUrl(`/permit-issuance/333/pfc/category-tier/0/activity-data/summary`),
    );
  });
});
