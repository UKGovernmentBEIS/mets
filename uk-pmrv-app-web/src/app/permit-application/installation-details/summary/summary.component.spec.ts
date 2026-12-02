import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DestroySubject } from '@core/services/destroy-subject.service';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { mockState } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';

import { PermitApplicationInstallationDetailsSummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  let component: PermitApplicationInstallationDetailsSummaryComponent;
  let fixture: ComponentFixture<PermitApplicationInstallationDetailsSummaryComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitApplicationInstallationDetailsSummaryComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        DestroySubject,
      ],
    }).compileComponents();

    store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);

    fixture = TestBed.createComponent(PermitApplicationInstallationDetailsSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
