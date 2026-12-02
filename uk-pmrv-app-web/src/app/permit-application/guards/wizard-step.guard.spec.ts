import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Route, Router, RouterStateSnapshot, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { mockState } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';

import { wizardStepGuard } from './wizard-step.guard';

describe('wizardStepGuard', () => {
  let store: PermitApplicationStore<PermitApplicationState>;

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => wizardStepGuard(...guardParameters));

  // Builds a chain of ActivatedRouteSnapshot stand-ins mirroring the given path segments, so
  // `route.parent`/`pathFromRoot` behave like the real router tree regardless of how many
  // ancestor segments (account/workflow prefixes, task vs action, review or not) sit above the
  // section route.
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

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    // wizardStepGuard reads router.currentNavigation() for the `changing` state flag, which is
    // only populated by the router during a real navigation - stub it for these direct-call tests.
    jest.spyOn(TestBed.inject(Router), 'currentNavigation').mockReturnValue({ extras: {} } as any);
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('resolves the section from a task-based URL (operator)', () => {
    const isWizardCompletedSpy = jest.spyOn(store, 'isWizardCompleted');
    const route = buildRouteChain(['permit-variation', '126', 'permit-type', 'summary']);

    expect(() =>
      executeGuard(route, { url: '/permit-variation/126/permit-type/summary' } as RouterStateSnapshot),
    ).not.toThrow();
    expect(isWizardCompletedSpy).toHaveBeenCalledWith('PERMIT_TYPE');
  });

  it('resolves the section from an action-based review URL (regulator), regardless of extra prefix segments', () => {
    const isWizardCompletedSpy = jest.spyOn(store, 'isWizardCompleted');
    const route = buildRouteChain([
      'accounts',
      '3',
      'workflows',
      'AEMV00003-1',
      'permit-variation',
      'action',
      '126',
      'review',
      'permit-type',
      'summary',
    ]);

    expect(() =>
      executeGuard(route, {
        url: '/accounts/3/workflows/AEMV00003-1/permit-variation/action/126/review/permit-type/summary',
      } as RouterStateSnapshot),
    ).not.toThrow();
    expect(isWizardCompletedSpy).toHaveBeenCalledWith('PERMIT_TYPE');
  });

  it('builds a redirect back through every ancestor segment when the wizard is not completed', () => {
    jest.spyOn(store, 'isWizardCompleted').mockReturnValue(false);
    const route = buildRouteChain(['permit-variation', 'action', '126', 'review', 'permit-type', 'summary']);

    const result = executeGuard(route, {
      url: '/permit-variation/action/126/review/permit-type/summary',
    } as RouterStateSnapshot);

    expect(result).toEqual(TestBed.inject(Router).parseUrl('permit-variation/action/126/review/permit-type'));
  });
});
