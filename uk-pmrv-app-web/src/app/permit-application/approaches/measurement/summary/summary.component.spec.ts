import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitMeasurementApproachSummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  let component: PermitMeasurementApproachSummaryComponent;
  let fixture: ComponentFixture<PermitMeasurementApproachSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementApproachSummaryComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitMeasurementApproachSummaryComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
