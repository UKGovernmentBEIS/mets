import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { SharedModule } from '../../../../shared/shared.module';
import { SharedPermitModule } from '../../../shared/shared-permit.module';
import { PermitApplicationStore } from '../../../store/permit-application.store';
import { mockState } from '../../../testing/mock-state';
import { PermitInstallationDetailsDescriptionSummaryTemplateComponent } from './description-summary-template.component';

describe('DescriptionSummaryTemplateComponent', () => {
  let component: PermitInstallationDetailsDescriptionSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitInstallationDetailsDescriptionSummaryTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PermitInstallationDetailsDescriptionSummaryTemplateComponent],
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
    const store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(PermitInstallationDetailsDescriptionSummaryTemplateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('installationDescription', mockState.permit.installationDescription);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
