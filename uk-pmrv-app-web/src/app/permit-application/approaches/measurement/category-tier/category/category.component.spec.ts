import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { ApproachTaskPipe } from '@permit-application/approaches/approach-task.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { ActivatedRouteStub, mockClass } from '@testing';

import { TasksService } from 'pmrv-api';

import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { mockState, mockStateBuild } from '../../../../testing/mock-state';
import { PermitMeasurementCategoryComponent } from './category.component';

describe('CategoryComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitMeasurementCategoryComponent;
  let fixture: ComponentFixture<PermitMeasurementCategoryComponent>;

  const tasksService = mockClass(TasksService);
  const route = new ActivatedRouteStub({ taskId: '237', index: '0' }, null, {
    taskKey: 'monitoringApproaches.MEASUREMENT_CO2.emissionPointCategoryAppliedTiers',
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitMeasurementCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementCategoryComponent],
      providers: [
        ApproachTaskPipe,
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: tasksService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  describe('for editing emission point category', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState(
        mockStateBuild(mockState, {
          MEASUREMENT_CO2_Category: [true],
          MEASUREMENT_CO2_Measured_Emissions: [false],
          MEASUREMENT_CO2_Applied_Standard: [false],
          MEASUREMENT_CO2_Biomass_Fraction: [false],
        }),
      );
    });
    beforeEach(createComponent);

    it('should create', () => {
      expect(component).toBeTruthy();
    });
  });
});
