import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

import { firstValueFrom, Observable } from 'rxjs';

import { PermitVariationStore } from '../../store/permit-variation.store';
import { mockPermitVariationReviewOperatorLedPayload } from '../../testing/mock';
import { SummaryGuard } from './summary.guard';

describe('SummaryGuard', () => {
  let store: PermitVariationStore;
  let guard: SummaryGuard;
  let router: Router;

  const activatedRouteSnapshot = new ActivatedRouteSnapshot();
  activatedRouteSnapshot.params = { taskId: mockPermitVariationReviewOperatorLedPayload.requestTaskId };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient()] });

    guard = TestBed.inject(SummaryGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitVariationStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow if status is completed', async () => {
    jest.spyOn(router, 'currentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);
    store.setState({
      ...mockPermitVariationReviewOperatorLedPayload,
      permitVariationDetails: null,
      permitVariationDetailsCompleted: true,
    });

    await expect(
      firstValueFrom(guard.canActivate(activatedRouteSnapshot) as Observable<true | UrlTree>),
    ).resolves.toEqual(true);
  });

  it('should redirect to about if not started', async () => {
    jest.spyOn(router, 'currentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);
    store.setState({
      ...mockPermitVariationReviewOperatorLedPayload,
      permitVariationDetails: null,
      permitVariationDetailsCompleted: false,
    });

    await expect(
      firstValueFrom(guard.canActivate(activatedRouteSnapshot) as Observable<true | UrlTree>),
    ).resolves.toEqual(router.parseUrl('/permit-variation/237/about-variation'));
  });
});
