import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { SharedModule } from '../../../../shared/shared.module';
import { SharedPermitModule } from '../../../shared/shared-permit.module';
import { PermitApplicationStore } from '../../../store/permit-application.store';
import { mockState } from '../../../testing/mock-state';
import { PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent } from './regulated-activities-summary-template.component';

describe('RegulatedActivitiesSummaryTemplateComponent', () => {
  let component: PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule, SharedPermitModule],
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
    const store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(PermitInstallationDetailsRegulatedActivitiesSummaryTemplateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('regulatedActivities', mockState.permit.regulatedActivities);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
