import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SharedModule } from '@shared/shared.module';
import { BasePage } from '@testing';

import { PermitConfidentialityStatementSummaryTemplateComponent } from './confidentiality-statement-summary-template.component';

describe('PermitConfidentialityStatementSummaryTemplateComponent', () => {
  let page: Page;
  let component: PermitConfidentialityStatementSummaryTemplateComponent;
  let fixture: ComponentFixture<PermitConfidentialityStatementSummaryTemplateComponent>;

  class Page extends BasePage<PermitConfidentialityStatementSummaryTemplateComponent> {
    get definitions() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }

    get rows() {
      return this.queryAll<HTMLTableRowElement>('govuk-table tr')
        .filter((el) => !el.querySelector('th'))
        .map((el) => Array.from(el.querySelectorAll('td')).map((td) => td.textContent.trim()));
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [SharedModule],
    }).compileComponents();
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitConfidentialityStatementSummaryTemplateComponent);
    component = fixture.componentInstance;
  };

  describe('for existing definitions', () => {
    beforeEach(createComponent);

    beforeEach(() => {
      fixture.componentRef.setInput('data', {
        exist: true,
        confidentialSections: [
          {
            explanation: 'explanation 1',
            section: 'section 1',
          },
          {
            explanation: 'explanation 2',
            section: 'section 2',
          },
        ],
      });
      page = new Page(fixture);
      fixture.detectChanges();
      jest.clearAllMocks();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show summary details', () => {
      expect(page.rows).toEqual([
        ['section 1', 'explanation 1', ''],
        ['section 2', 'explanation 2', ''],
      ]);
    });
  });

  describe('for no definitions', () => {
    beforeEach(createComponent);

    beforeEach(() => {
      fixture.componentRef.setInput('data', { exist: false });
      page = new Page(fixture);
      fixture.detectChanges();
      jest.clearAllMocks();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show summary details', () => {
      expect(page.definitions).toHaveLength(1);
      expect(page.definitions).toEqual([
        ['Is any of the information in your application commercially confidential?', 'No'],
      ]);
    });
  });
});
