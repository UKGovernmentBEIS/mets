import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom, Observable } from 'rxjs';

import { ActivatedRouteSnapshotStub } from '@testing';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationState } from '../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../store/permit-application.store';
import { mockState, mockStateBuild } from '../../../testing/mock-state';
import { WizardStepGuard } from './wizard-step.guard';

describe('WizardStepGuard', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let guard: WizardStepGuard;
  let router: Router;

  const route0 = new ActivatedRouteSnapshotStub({
    taskId: '1',
    index: '0',
  });
  Object.defineProperty(route0, 'data', {
    value: { statusKey: 'INHERENT_CO2' },
  });
  Object.defineProperty(route0, 'pathFromRoot', {
    value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('1', {})] }],
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule],
      providers: [
        WizardStepGuard,
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    guard = TestBed.inject(WizardStepGuard);
    router = TestBed.inject(Router);
    store = TestBed.inject(PermitApplicationStore);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate if task does not exist yet', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(
      mockStateBuild({
        monitoringApproaches: {
          INHERENT_CO2: {
            type: 'INHERENT_CO2',
          },
        },
      }),
    );

    await expect(firstValueFrom(guard.canActivate(route0) as Observable<true | UrlTree>)).resolves.toEqual(true);
  });

  it('should activate if task is changing', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: true } } } as any);

    await expect(guard.canActivate(route0)).toEqual(true);
  });

  it('should redirect to items list if wizard is complete', async () => {
    jest.spyOn(router, 'getCurrentNavigation').mockReturnValue({ extras: { state: { changing: false } } } as any);

    store.setState(mockState);

    await expect(firstValueFrom(guard.canActivate(route0) as Observable<true | UrlTree>)).resolves.toEqual(
      router.parseUrl(`/permit-issuance/1/inherent-co2`),
    );
  });
});
