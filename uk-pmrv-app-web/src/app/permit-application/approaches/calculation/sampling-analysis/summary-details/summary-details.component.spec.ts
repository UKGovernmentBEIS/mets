import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationOfCO2MonitoringApproach, TasksService } from 'pmrv-api';

import { BasePage, mockClass } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { mockState } from '../../../../testing/mock-state';
import { PermitCalculationSummaryDetailsComponent } from './summary-details.component';

describe('SummaryDetailsComponent', () => {
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitCalculationSummaryDetailsComponent;
  let fixture: ComponentFixture<PermitCalculationSummaryDetailsComponent>;

  const tasksService = mockClass(TasksService);

  class Page extends BasePage<PermitCalculationSummaryDetailsComponent> {
    get summaryListValues() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationSummaryDetailsComponent],
      providers: [
        { provide: TasksService, useValue: tasksService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(PermitCalculationSummaryDetailsComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the list of data', () => {
    const samplingPlan = (mockState.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach)
      .samplingPlan;

    expect(page.summaryListValues).toEqual([
      ['Do you undertake sampling and analysis?', 'Yes'],
      ['Procedure description', samplingPlan.details.analysis.procedureDescription],
      ['Procedure document', samplingPlan.details.analysis.procedureDocumentName],
      ['Procedure reference', samplingPlan.details.analysis.procedureReference],
      ['Diagram reference', samplingPlan.details.analysis.diagramReference],
      [
        'Department or role responsible for the procedure and the generated data',
        samplingPlan.details.analysis.responsibleDepartmentOrRole,
      ],
      ['Location of records', samplingPlan.details.analysis.locationOfRecords],
      ['IT system used', samplingPlan.details.analysis.itSystemUsed],
      ['European or other standards applied', samplingPlan.details.analysis.appliedStandards],
      ['Procedure description', samplingPlan.details.procedurePlan.procedureDescription],
      ['Procedure document', samplingPlan.details.procedurePlan.procedureDocumentName],
      ['Procedure reference', samplingPlan.details.procedurePlan.procedureReference],
      ['Diagram reference', samplingPlan.details.procedurePlan.diagramReference],
      [
        'Department or role responsible for the procedure and the generated data',
        samplingPlan.details.procedurePlan.responsibleDepartmentOrRole,
      ],
      ['Location of records', samplingPlan.details.procedurePlan.locationOfRecords],
      ['IT system used', samplingPlan.details.procedurePlan.itSystemUsed],
      ['European or other standards applied', samplingPlan.details.procedurePlan.appliedStandards],
      ['Sampling plan procedure', 'samplingPlan.pdf'],
      ['Procedure description', samplingPlan.details.appropriateness.procedureDescription],
      ['Procedure document', samplingPlan.details.appropriateness.procedureDocumentName],
      ['Procedure reference', samplingPlan.details.appropriateness.procedureReference],
      ['Diagram reference', samplingPlan.details.appropriateness.diagramReference],
      [
        'Department or role responsible for the procedure and the generated data',
        samplingPlan.details.appropriateness.responsibleDepartmentOrRole,
      ],
      ['Location of records', samplingPlan.details.appropriateness.locationOfRecords],
      ['IT system used', samplingPlan.details.appropriateness.itSystemUsed],
      ['European or other standards applied', samplingPlan.details.appropriateness.appliedStandards],
      ['Are stock estimates carried out as part of the emission calculations?', 'Yes'],
      ['Procedure description', samplingPlan.details.yearEndReconciliation.procedureForm.procedureDescription],
      ['Procedure document', samplingPlan.details.yearEndReconciliation.procedureForm.procedureDocumentName],
      ['Procedure reference', samplingPlan.details.yearEndReconciliation.procedureForm.procedureReference],
      ['Diagram reference', samplingPlan.details.yearEndReconciliation.procedureForm.diagramReference],
      [
        'Department or role responsible for the procedure and the generated data',
        samplingPlan.details.yearEndReconciliation.procedureForm.responsibleDepartmentOrRole,
      ],
      ['Location of records', samplingPlan.details.yearEndReconciliation.procedureForm.locationOfRecords],
      ['IT system used', samplingPlan.details.yearEndReconciliation.procedureForm.itSystemUsed],
      [
        'European or other standards applied',
        samplingPlan.details.yearEndReconciliation.procedureForm.appliedStandards,
      ],
    ]);
  });
});
