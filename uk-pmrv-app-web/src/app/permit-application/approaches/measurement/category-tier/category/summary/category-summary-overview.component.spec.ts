import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { FindEmissionPointPipe } from '@permit-application/shared/pipes/find-emission-point.pipe';
import { SourceStreamPipe } from '@permit-application/shared/pipes/source-stream.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { CategoryTypeNamePipe } from '@shared/pipes/category-type-name.pipe';
import { SourceStreamDescriptionPipe } from '@shared/pipes/source-streams-description.pipe';
import { TransferredCO2N2ODirectionsPipe } from '@shared/pipes/transferred-co2-n2o-directions.pipe';

import { MeasurementOfCO2MonitoringApproach } from 'pmrv-api';

import { BasePage } from '../../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../../permit-issuance/store/permit-issuance.store';
import { SharedModule } from '../../../../../../shared/shared.module';
import { EmissionPointPipe } from '../../../../../shared/pipes/emission-point.pipe';
import { EmissionSourcePipe } from '../../../../../shared/pipes/emission-source.pipe';
import { FindSourceStreamPipe } from '../../../../../shared/pipes/find-source-stream.pipe';
import { TaskPipe } from '../../../../../shared/pipes/task.pipe';
import { TierSourceStreamNamePipe } from '../../../../../shared/pipes/tier-source-stream-name.pipe';
import { mockPermitApplyPayload } from '../../../../../testing/mock-permit-apply-action';
import { mockState } from '../../../../../testing/mock-state';
import { PermitMeasurementCategorySummaryOverviewComponent } from './category-summary-overview.component';

describe('CategorySummaryOverviewComponent', () => {
  let component: PermitMeasurementCategorySummaryOverviewComponent;
  let fixture: ComponentFixture<TestComponent>;
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;

  @Component({
    standalone: false,
    template: `
      <app-permit-measurement-category-summary-overview
        [data]="data"></app-permit-measurement-category-summary-overview>
    `,
  })
  class TestComponent {
    data = (mockPermitApplyPayload.permit.monitoringApproaches.MEASUREMENT_CO2 as MeasurementOfCO2MonitoringApproach)
      .emissionPointCategoryAppliedTiers[0].emissionPointCategory;
  }

  class Page extends BasePage<TestComponent> {
    get summaryDefinitions() {
      return this.queryAll('dd').map((row) => row.textContent.trim());
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FindEmissionPointPipe,
        CategoryTypeNamePipe,
        TaskPipe,
        SharedModule,
        FindSourceStreamPipe,
        EmissionSourcePipe,
        TierSourceStreamNamePipe,
        TransferredCO2N2ODirectionsPipe,
        PermitMeasurementCategorySummaryOverviewComponent,
        SourceStreamPipe,
      ],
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
      By.directive(PermitMeasurementCategorySummaryOverviewComponent),
    ).componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the emission point category summary', () => {
    expect(page.summaryDefinitions).toEqual([
      '13123124 White Spirit & SBP',
      'S1 Boiler',
      'The big Ref Emission point 1',
      '23.8 tonnes',
      'No',
    ]);
  });
});
