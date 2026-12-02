import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitTypeSummaryComponent } from '@permit-application/permit-type/permit-type-summary/permit-type-summary.component';
import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mockState } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';

import { PermitManagementProceduresSummaryComponent } from './permit-management-procedures-summary.component';

describe('PermitManagementProceduresSummaryComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitManagementProceduresSummaryComponent;
  let fixture: ComponentFixture<PermitManagementProceduresSummaryComponent>;

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitManagementProceduresSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitTypeSummaryComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);

    createComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
