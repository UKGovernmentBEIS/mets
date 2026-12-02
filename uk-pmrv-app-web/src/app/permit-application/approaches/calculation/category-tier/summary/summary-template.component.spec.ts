import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store';

import { ActivatedRouteStub, BasePage } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { PermitCalculationCategoryTierSubtaskSummaryTemplateComponent } from './summary-template.component';

describe('SummaryTemplateComponent', () => {
  let component: PermitCalculationCategoryTierSubtaskSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitCalculationCategoryTierSubtaskSummaryTemplateComponent>;
  let page: Page;

  const route = new ActivatedRouteStub({ index: '0' }, null, {
    taskKey: 'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
    statusKey: 'CALCULATION_CO2_Emission_Factor',
  });

  class Page extends BasePage<PermitCalculationCategoryTierSubtaskSummaryTemplateComponent> {
    get answers() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationCategoryTierSubtaskSummaryTemplateComponent],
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
    fixture = TestBed.createComponent(PermitCalculationCategoryTierSubtaskSummaryTemplateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', {
      exist: true,
      tier: 'TIER_2B',
      isHighestRequiredTier: true,
      defaultValueApplied: true,
      standardReferenceSource: {
        type: 'MONITORING_REPORTING_REGULATION_ARTICLE_36_3',
      },
      analysisMethodUsed: false,
    });
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display analysis method list', () => {
    expect(page.answers).toEqual([
      ['Using emission factor as part of your calculation?', 'Yes'],
      ['Tier applied', 'Tier 2b'],
      ['Applying the highest required tier?', 'Yes'],
      ['Applying a default value', 'Yes'],
      ['Standard reference source', 'Monitoring and Reporting Regulation, Article 36(3)'],
      ['Using an analysis method?', 'No'],
    ]);
  });
});
