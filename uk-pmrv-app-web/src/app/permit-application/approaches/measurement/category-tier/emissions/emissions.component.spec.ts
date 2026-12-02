import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { FindEmissionPointPipe } from '@permit-application/shared/pipes/find-emission-point.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { mockStateBuild } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store';
import { ActivatedRouteStub } from '@testing';

import { PermitMeasurementCategoryTierEmissionsComponent } from './emissions.component';

describe('EmissionsComponent', () => {
  let component: PermitMeasurementCategoryTierEmissionsComponent;
  let fixture: ComponentFixture<PermitMeasurementCategoryTierEmissionsComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;

  const route = new ActivatedRouteStub(
    {},
    {},
    {
      taskKey: 'MEASUREMENT_CO2',
    },
  );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementCategoryTierEmissionsComponent],
      providers: [
        FindEmissionPointPipe,
        { provide: ActivatedRoute, useValue: route },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();

    store = TestBed.inject(PermitApplicationStore);
    store.setState(
      mockStateBuild(
        {
          measurementDevicesOrMethods: [],
          monitoringApproaches: {
            MEASUREMENT_CO2: {
              emissionPointCategoryAppliedTiers: [],
            },
          },
        },
        {
          sourceStreams: [false],
          MEASUREMENT_CO2_Category: [false],
          MEASUREMENT_CO2_Measured_Emissions: [false],
        },
      ),
    );

    fixture = TestBed.createComponent(PermitMeasurementCategoryTierEmissionsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
