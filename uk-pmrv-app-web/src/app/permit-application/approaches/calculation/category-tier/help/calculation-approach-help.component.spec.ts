import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationStore } from '../../../../store/permit-application.store';
import { PermitCalculationApproachHelpComponent } from './calculation-approach-help.component';

describe('CalculationApproachHelpComponent', () => {
  let component: PermitCalculationApproachHelpComponent;
  let fixture: ComponentFixture<PermitCalculationApproachHelpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationApproachHelpComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PermitCalculationApproachHelpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
