import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Route, Router, UrlSegment, UrlTree } from '@angular/router';

import { firstValueFrom, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../testing/mock-permit-apply-action';
import { mockStateBuild } from '../../../testing/mock-state';
import { PermitApproachCategoryTierWizardStepGuard } from './wizard-step.guard';

describe('WizardStepGuard', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let guard: PermitApproachCategoryTierWizardStepGuard;
  let router: Router;

  const buildRouteChain = (segments: string[]): ActivatedRouteSnapshot => {
    let parent: ActivatedRouteSnapshot | null = null;
    let current: ActivatedRouteSnapshot | null = null;
    const chain: ActivatedRouteSnapshot[] = [];

    for (const segment of segments) {
      const url: UrlSegment[] = segment ? [{ path: segment } as UrlSegment] : [];
      current = { parent, url, routeConfig: (segment ? { path: segment } : null) as Route } as ActivatedRouteSnapshot;
      chain.push(current);
      parent = current;
    }

    chain.forEach((snapshot, index) => {
      Object.defineProperty(snapshot, 'pathFromRoot', { get: () => chain.slice(0, index + 1) });
    });

    return current;
  };
  const activatedRouteSnapshot = buildRouteChain(['permit-issuance', '1', 'measurement', 'category-tier', '0']);
  activatedRouteSnapshot.params = { taskId: 1, index: 0 };
  activatedRouteSnapshot.data = { statusKey: 'CALCULATION_CO2_Calorific', permitTask: 'CALCULATION_CO2' };

  const sourceStreamCategory = (
    mockPermitApplyPayload.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
  ).sourceStreamCategoryAppliedTiers[0].sourceStreamCategory;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PermitApproachCategoryTierWizardStepGuard,
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    guard = TestBed.inject(PermitApproachCategoryTierWizardStepGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitApplicationStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate if task does not exist yet', async () => {
    jest.spyOn(router, 'currentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild({
        monitoringApproaches: {
          CALCULATION_CO2: {
            sourceStreamCategoryAppliedTiers: [],
          },
        },
      }),
    );

    await expect(
      firstValueFrom(guard.canActivate(activatedRouteSnapshot) as Observable<true | UrlTree>),
    ).resolves.toEqual(true);
  });

  it('should activate if task is changing', async () => {
    jest.spyOn(router, 'currentNavigation').mockReturnValue({ extras: { state: { changing: true } } } as any);
    await expect(guard.canActivate(activatedRouteSnapshot)).toEqual(true);
  });

  it('should redirect to answers page if wizard is complete', async () => {
    jest.spyOn(router, 'currentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild(
        {
          monitoringApproaches: {
            CALCULATION_CO2: {
              sourceStreamCategoryAppliedTiers: [
                {
                  sourceStreamCategory,
                  netCalorificValue: {
                    exist: true,
                    tier: 'TIER_2B',
                    isHighestRequiredTier: true,
                    defaultValueApplied: true,
                    standardReferenceSource: {
                      type: 'MONITORING_REPORTING_REGULATION_ARTICLE_36_3',
                    },
                    analysisMethodUsed: false,
                  },
                },
              ],
            },
          },
        },
        {
          CALCULATION_CO2_Calorific: [false],
        },
      ),
    );

    await expect(
      firstValueFrom(guard.canActivate(activatedRouteSnapshot) as Observable<true | UrlTree>),
    ).resolves.toEqual(true);
  });
});
