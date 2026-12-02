import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { SharedModule } from '../../../../shared/shared.module';
import { SharedPermitModule } from '../../../shared/shared-permit.module';
import { PermitApplicationStore } from '../../../store/permit-application.store';
import { mockState } from '../../../testing/mock-state';
import { PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent } from './permits-summary-template.component';

describe('PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent', () => {
  let component: PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent],
      imports: [SharedModule, SharedPermitModule],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    const store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(PermitApplicationInstallationDetailsPermitsSummaryTemplateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput(
      'environmentalPermitsAndLicences',
      mockState?.permit?.environmentalPermitsAndLicences,
    );
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
