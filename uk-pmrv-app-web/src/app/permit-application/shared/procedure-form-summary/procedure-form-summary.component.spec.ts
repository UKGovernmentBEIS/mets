import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { BasePage } from '../../../../testing';
import { PermitProcedureFormSummaryComponent } from './procedure-form-summary.component';

describe('ProcedureFormSummaryComponent', () => {
  let component: PermitProcedureFormSummaryComponent;
  let fixture: ComponentFixture<TestComponent>;
  let page: Page;

  @Component({
    standalone: false,
    template: `
      <app-permit-procedure-form-summary [details]="details"></app-permit-procedure-form-summary>
    `,
  })
  class TestComponent {
    details = procedureForm;
  }

  const procedureForm = {
    appliedStandards: 'appliedStandards2',
    locationOfRecords: 'locationOfRecords2',
    procedureDescription: 'procedureDescription2',
    procedureDocumentName: 'procedureDocumentName2',
    procedureReference: 'procedureReference2',
    responsibleDepartmentOrRole: 'responsibleDepartmentOrRole2',
  };

  class Page extends BasePage<TestComponent> {
    get summaryListValues() {
      return this.queryAll<HTMLDListElement>('dl').map((installation) =>
        Array.from(installation.querySelectorAll('dd')).map((dd) => dd.textContent.trim()),
      );
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitProcedureFormSummaryComponent],
      declarations: [TestComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.debugElement.query(By.directive(PermitProcedureFormSummaryComponent)).componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the details that have value', () => {
    expect(page.summaryListValues).toEqual([
      [
        procedureForm.procedureDescription,
        procedureForm.procedureDocumentName,
        procedureForm.procedureReference,
        procedureForm.responsibleDepartmentOrRole,
        procedureForm.locationOfRecords,
        procedureForm.appliedStandards,
      ],
    ]);
  });
});
