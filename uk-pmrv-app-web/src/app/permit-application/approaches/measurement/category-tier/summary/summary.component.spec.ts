import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitMeasurementCategoryTierSummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  let component: PermitMeasurementCategoryTierSummaryComponent;
  let fixture: ComponentFixture<PermitMeasurementCategoryTierSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementCategoryTierSummaryComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitMeasurementCategoryTierSummaryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
