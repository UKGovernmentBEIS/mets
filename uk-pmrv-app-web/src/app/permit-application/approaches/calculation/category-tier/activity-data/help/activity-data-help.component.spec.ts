import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitCalculationActivityDataHelpComponent } from './activity-data-help.component';

describe('ActivityDataHelpComponent', () => {
  let component: PermitCalculationActivityDataHelpComponent;
  let fixture: ComponentFixture<PermitCalculationActivityDataHelpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationActivityDataHelpComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(PermitCalculationActivityDataHelpComponent);
    component = fixture.componentInstance;
  }

  beforeEach(createComponent);

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
