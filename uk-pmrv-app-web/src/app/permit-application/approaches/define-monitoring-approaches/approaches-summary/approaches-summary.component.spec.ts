import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';
import { BasePage } from '@testing';

import { mockState } from '../../../testing/mock-state';
import { PermitApproachesSummaryComponent } from './approaches-summary.component';

describe('ApproachesSummaryComponent', () => {
  let component: PermitApproachesSummaryComponent;
  let fixture: ComponentFixture<PermitApproachesSummaryComponent>;
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;

  class Page extends BasePage<PermitApproachesSummaryComponent> {
    get monitoringApproaches() {
      return this.query('dd[govukSummaryListRowValue]').textContent.trim();
    }

    get notificationBanner() {
      return this.query('.govuk-notification-banner');
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitApproachesSummaryComponent],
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
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'currentNavigation').mockReturnValue({ extras: { state: { notification: true } } } as any);
    fixture = TestBed.createComponent(PermitApproachesSummaryComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the list of data', () => {
    expect(page.monitoringApproaches).toEqual(
      [
        'Calculation of CO2',
        'Measurement of CO2',
        'Fallback approach',
        'Measurement of nitrous oxide (N2O)',
        'Calculation of perfluorocarbons (PFC)',
        'Inherent CO2 emissions',
        'Procedures for transferred CO2 or N2O',
      ].join(''),
    );
  });

  it('should display the notification banner', () => {
    expect(page.notificationBanner).toBeTruthy();
  });
});
