import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitCalculationApproachSummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  let component: PermitCalculationApproachSummaryComponent;
  let fixture: ComponentFixture<PermitCalculationApproachSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationApproachSummaryComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitCalculationApproachSummaryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
