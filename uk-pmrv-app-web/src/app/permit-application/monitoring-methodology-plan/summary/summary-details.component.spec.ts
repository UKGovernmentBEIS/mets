import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { ActivatedRouteStub, BasePage } from '../../../../testing';
import { PermitIssuanceStore } from '../../../permit-issuance/store/permit-issuance.store';
import { mockState } from '../../testing/mock-state';
import { MonitoringMethodologyPlanSummaryDetailsComponent } from './summary-details.component';

describe('MonitoringMethodologyPlanSummaryDetailsComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: MonitoringMethodologyPlanSummaryDetailsComponent;
  let fixture: ComponentFixture<MonitoringMethodologyPlanSummaryDetailsComponent>;
  let page: Page;

  const route = new ActivatedRouteStub({}, {}, { permitTask: 'monitoringMethodologyPlans' });

  class Page extends BasePage<MonitoringMethodologyPlanSummaryDetailsComponent> {
    get answers() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonitoringMethodologyPlanSummaryDetailsComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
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
    fixture = TestBed.createComponent(MonitoringMethodologyPlanSummaryDetailsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('monitoringMethodologyPlans', mockState.permit?.monitoringMethodologyPlans);
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display summary details', () => {
    expect(page.answers).toEqual([
      ['Are you providing a monitoring methodology plan as part of your permit application?', 'No'],
    ]);
  });
});
