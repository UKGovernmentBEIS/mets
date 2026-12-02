import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { CategoryTypeNamePipe } from '@shared/pipes/category-type-name.pipe';
import { SourceStreamDescriptionPipe } from '@shared/pipes/source-streams-description.pipe';
import { TransferredCO2N2ODirectionsPipe } from '@shared/pipes/transferred-co2-n2o-directions.pipe';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { BasePage } from '../../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../../permit-issuance/store/permit-issuance.store';
import { EmissionPointPipe } from '../../../../../shared/pipes/emission-point.pipe';
import { mockPermitApplyPayload } from '../../../../../testing/mock-permit-apply-action';
import { mockState } from '../../../../../testing/mock-state';
import { PermitCalculationCategorySummaryOverviewComponent } from './category-summary-overview.component';

describe('CategorySummaryOverviewComponent', () => {
  let component: PermitCalculationCategorySummaryOverviewComponent;
  let fixture: ComponentFixture<TestComponent>;
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;

  @Component({
    standalone: false,
    template: `
      <app-permit-calculation-category-summary-overview
        [data]="sourceStream"></app-permit-calculation-category-summary-overview>
    `,
  })
  class TestComponent {
    sourceStream = (
      mockPermitApplyPayload.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
    ).sourceStreamCategoryAppliedTiers[0].sourceStreamCategory;
  }

  class Page extends BasePage<TestComponent> {
    get summaryDefinitions() {
      return this.queryAll('dd').map((row) => row.textContent.trim());
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationCategorySummaryOverviewComponent],
      declarations: [TestComponent, EmissionPointPipe],
      providers: [
        SourceStreamDescriptionPipe,
        CategoryTypeNamePipe,
        TransferredCO2N2ODirectionsPipe,
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.debugElement.query(
      By.directive(PermitCalculationCategorySummaryOverviewComponent),
    ).componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the source stream category summary', () => {
    expect(page.summaryDefinitions).toEqual([
      '13123124 White Spirit & SBP: Major',
      'S1 Boiler',
      '23.5 tonnes',
      'Standard calculation',
      'YesExported out of our installation and used to produce precipitated calcium carbonate, in which the used CO2 is chemically bound',
      'Installation emitter ID: 12345',
      'test@beis.com',
    ]);
  });
});
