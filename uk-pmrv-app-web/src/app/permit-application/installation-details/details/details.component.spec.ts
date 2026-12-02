import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CountryService } from '@core/services/country.service';
import { SharedPermitModule } from '@permit-application/shared/shared-permit.module';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { mockState } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';
import { SharedModule } from '@shared/shared.module';
import { BasePage, CountryServiceStub } from '@testing';

import { LocationOnShoreDTO } from 'pmrv-api';

import { PermitApplicationInstallationDetailsComponent } from './details.component';

describe('DetailsComponent', () => {
  let page: Page;
  let component: PermitApplicationInstallationDetailsComponent;
  let fixture: ComponentFixture<PermitApplicationInstallationDetailsComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;

  class Page extends BasePage<PermitApplicationInstallationDetailsComponent> {
    get summaryPairText() {
      return Array.from(this.queryAll<HTMLDivElement>('.govuk-summary-list__row'))
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .filter(([, data]) => !!data)
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PermitApplicationInstallationDetailsComponent],
      imports: [SharedModule, SharedPermitModule],
      providers: [
        provideRouter([]),
        { provide: CountryService, useClass: CountryServiceStub },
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

    fixture = TestBed.createComponent(PermitApplicationInstallationDetailsComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display summary', () => {
    const location = mockState.installationOperatorDetails.installationLocation as LocationOnShoreDTO;

    expect(page.summaryPairText).toEqual([
      ['Installation name', mockState.installationOperatorDetails.installationName],
      ['Site name', mockState.installationOperatorDetails.siteName],
      [
        'Installation address',
        `${location.gridReference}${location.address.line1}, ${location.address.line2}${location.address.city}${location.address.postcode}Greece`,
      ],
      ['Company registration number', mockState.installationOperatorDetails.companyReferenceNumber],
      ['Operator name', mockState.installationOperatorDetails.operator],
      ['Legal status', 'Limited Company'],
      [
        'Operator address',
        `${mockState.installationOperatorDetails.operatorDetailsAddress.line1}, ${mockState.installationOperatorDetails.operatorDetailsAddress.line2}${mockState.installationOperatorDetails.operatorDetailsAddress.city}${mockState.installationOperatorDetails.operatorDetailsAddress.postcode}Greece`,
      ],
    ]);
  });
});
