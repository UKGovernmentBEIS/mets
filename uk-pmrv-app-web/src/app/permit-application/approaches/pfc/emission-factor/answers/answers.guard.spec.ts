import { TestBed } from '@angular/core/testing';
import { Router, UrlSegment } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { firstValueFrom } from 'rxjs';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteSnapshotStub, mockClass } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationState } from '../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { mockState, mockStateBuild } from '../../../../testing/mock-state';
import { AnswersGuard } from './answers.guard';

describe('EmissionFactorAnswersGuard', () => {
  let guard: AnswersGuard;
  let store: PermitApplicationStore<PermitApplicationState>;

  const route0 = new ActivatedRouteSnapshotStub({
    taskId: '237',
  });
  Object.defineProperty(route0, 'pathFromRoot', {
    value: [{ url: [new UrlSegment('permit-issuance', {})] }, { url: [new UrlSegment('237', {})] }],
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        AnswersGuard,
        { provide: TasksService, useValue: mockClass(TasksService) },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    });
    store = TestBed.inject(PermitApplicationStore);
    guard = TestBed.inject(AnswersGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should activate tier2 emission factor answers view', async () => {
    store.setState(
      mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {
            tier2EmissionFactor: {
              exist: false,
            },
          },
        },
      }),
    );

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);

    store.setState(mockState);

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(true);
  });

  it('should redirect to tier2 emission factor summary view', async () => {
    store.setState(
      mockStateBuild(mockState, {
        CALCULATION_PFC_Tier2EmissionFactor: [true],
      }),
    );

    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/pfc/emission-factor/summary'),
    );
  });

  it('should redirect to tier2 emission factor view', async () => {
    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {
            tier2EmissionFactor: {
              exist: true,
            },
          },
        },
      }),
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/pfc/emission-factor'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {
            tier2EmissionFactor: {
              exist: true,
              determinationInstallation: {
                procedureDescription: 'procedureDescription',
                procedureDocumentName: 'procedureDocumentName',
                procedureReference: 'procedureReference',
                diagramReference: 'diagramReference',
                responsibleDepartmentOrRole: 'responsibleDepartmentOrRole',
                locationOfRecords: 'locationOfRecords',
                itSystemUsed: 'itSystemUsed',
                appliedStandards: 'appliedStandards',
              },
            },
          },
        },
      }),
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/pfc/emission-factor'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {
            tier2EmissionFactor: {
              exist: true,
              scheduleMeasurements: {
                procedureDescription: 'procedureDescription',
                procedureDocumentName: 'procedureDocumentName',
                procedureReference: 'procedureReference',
                diagramReference: 'diagramReference',
                responsibleDepartmentOrRole: 'responsibleDepartmentOrRole',
                locationOfRecords: 'locationOfRecords',
                itSystemUsed: 'itSystemUsed',
                appliedStandards: 'appliedStandards',
              },
            },
          },
        },
      }),
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/pfc/emission-factor'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {
            tier2EmissionFactor: {},
          },
        },
      }),
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/pfc/emission-factor'),
    );

    store.setState({
      ...mockStateBuild({
        monitoringApproaches: {
          CALCULATION_PFC: {},
        },
      }),
    });
    await expect(firstValueFrom(guard.canActivate(route0))).resolves.toEqual(
      TestBed.inject(Router).parseUrl('/permit-issuance/237/pfc/emission-factor'),
    );
  });
});
