import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { BasePage } from '../../../../../testing';
import { mockPermitApplyPayload } from '../../../testing/mock-permit-apply-action';
import { PermitApproachDescriptionSummaryTemplateComponent } from './approach-description-summary-template.component';

describe('SummaryTemplateComponent', () => {
  let component: PermitApproachDescriptionSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitApproachDescriptionSummaryTemplateComponent>;
  let page: Page;

  const calculationApproach = mockPermitApplyPayload.permit.monitoringApproaches
    .CALCULATION_CO2 as CalculationOfCO2MonitoringApproach;

  class Page extends BasePage<PermitApproachDescriptionSummaryTemplateComponent> {
    get summaryListValues() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitApproachDescriptionSummaryTemplateComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PermitApproachDescriptionSummaryTemplateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', calculationApproach.approachDescription);
    fixture.componentRef.setInput('groupKey', 'CALCULATION_CO2');
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the list of data', () => {
    expect(page.summaryListValues).toEqual([
      ['Calculation approach used to determine the annual CO2 emissions', calculationApproach.approachDescription],
    ]);
  });
});
