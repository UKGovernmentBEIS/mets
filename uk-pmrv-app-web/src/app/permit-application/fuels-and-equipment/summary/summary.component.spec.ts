import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitFuelsEquipmentSummaryComponent } from './summary.component';

describe('PermitFuelsEquipmentSummaryComponent', () => {
  let component: PermitFuelsEquipmentSummaryComponent;
  let fixture: ComponentFixture<PermitFuelsEquipmentSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitFuelsEquipmentSummaryComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitFuelsEquipmentSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
