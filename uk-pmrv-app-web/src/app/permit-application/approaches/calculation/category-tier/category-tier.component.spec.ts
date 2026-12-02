import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { FindSourceStreamPipe } from '@permit-application/shared/pipes/find-source-stream.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { ActivatedRouteStub } from '@testing';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../testing/mock-permit-apply-action';
import { mockStateBuild } from '../../../testing/mock-state';
import { PermitCalculationCategoryTierComponent } from './category-tier.component';

describe('CategoryTierComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitCalculationCategoryTierComponent;
  let fixture: ComponentFixture<PermitCalculationCategoryTierComponent>;

  const route = new ActivatedRouteStub({ taskId: '237', index: '0' }, null, {
    taskKey: 'monitoringApproaches.MEASUREMENT_CO2.sourceStreamCategoryAppliedTiers',
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitCalculationCategoryTierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationCategoryTierComponent],
      providers: [
        FindSourceStreamPipe,
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        { provide: ActivatedRoute, useValue: route },
      ],
    }).compileComponents();

    store = TestBed.inject(PermitApplicationStore);
    store.setState(
      mockStateBuild({
        ...mockPermitApplyPayload.permit,
        monitoringApproaches: {
          CALCULATION_CO2: {},
        },
        permitSectionsCompleted: {
          sourceStreams: [false],
        },
      }),
    );

    createComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
