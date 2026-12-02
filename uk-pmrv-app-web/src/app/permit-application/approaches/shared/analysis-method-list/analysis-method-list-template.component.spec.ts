import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';

import { ActivatedRouteStub, BasePage } from '../../../../../testing';
import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { PermitCalculationCategoryTierAnalysisMethodListTemplateComponent } from './analysis-method-list-template.component';

describe('AnalysisMethodListTemplateComponent', () => {
  let component: PermitCalculationCategoryTierAnalysisMethodListTemplateComponent;
  let fixture: ComponentFixture<PermitCalculationCategoryTierAnalysisMethodListTemplateComponent>;
  let page: Page;

  const route = new ActivatedRouteStub({ index: '0' }, null, {
    taskKey: 'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
    statusKey: 'CALCULATION_CO2_Emission_Factor',
  });

  class Page extends BasePage<PermitCalculationCategoryTierAnalysisMethodListTemplateComponent> {
    get answers() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationCategoryTierAnalysisMethodListTemplateComponent],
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
    fixture = TestBed.createComponent(PermitCalculationCategoryTierAnalysisMethodListTemplateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', [
      {
        analysis: 'analyze',
        files: [],
        frequencyMeetsMinRequirements: true,
        laboratoryAccredited: false,
        laboratoryName: 'lab',
        samplingFrequency: 'WEEKLY',
        subParameter: undefined,
      },
    ]);
    fixture.componentRef.setInput('link', 'biomass-fraction');
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display analysis method list', () => {
    expect(page.answers).toEqual([
      ['Method of analysis', 'analyze'],
      ['Sampling frequency', 'Weekly'],
      ['Sampling frequency requirements met?', 'Yes'],
      ['Laboratory name', 'lab'],
      ['Is the laboratory ISO17025 accredited?', 'No'],
      ['Supporting files or completed templates', 'Not provided'],
    ]);
  });
});
