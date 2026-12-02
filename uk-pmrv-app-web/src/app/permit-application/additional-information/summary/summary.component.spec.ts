import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store';

import { PermitAdditionalInformationSummaryComponent } from './summary.component';

describe('PermitAdditionalInformationSummaryComponent', () => {
  let component: PermitAdditionalInformationSummaryComponent;
  let fixture: ComponentFixture<PermitAdditionalInformationSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitAdditionalInformationSummaryComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitAdditionalInformationSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
