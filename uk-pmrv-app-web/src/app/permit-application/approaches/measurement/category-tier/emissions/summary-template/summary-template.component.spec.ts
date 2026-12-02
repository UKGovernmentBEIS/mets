import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent } from './summary-template.component';

describe('SummaryTemplateComponent', () => {
  let component: PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitMeasurementCategoryTierEmissionsSummaryTemplateComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
