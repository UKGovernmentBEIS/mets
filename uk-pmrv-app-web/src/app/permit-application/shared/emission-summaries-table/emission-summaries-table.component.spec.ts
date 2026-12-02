import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { mockState } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store';
import { BasePage } from '@testing';

import { EmissionSummary } from 'pmrv-api';

import { PermitEmissionSummariesTableComponent } from './emission-summaries-table.component';

describe('EmissionSummariesTableComponent', () => {
  @Component({
    imports: [PermitEmissionSummariesTableComponent],
    template: `
      <app-permit-emission-summaries-table
        [data]="data"
        [isEditable]="isEditable"></app-permit-emission-summaries-table>
    `,
  })
  class TestComponent {
    data: Array<EmissionSummary> = [
      {
        sourceStream: '16236817394240.1574963093314663',
        emissionPoints: ['16363790610230.8369404469603225'],
        emissionSources: ['16245246343280.27155194483385103'],
      },
    ];
    isEditable = true;
  }

  let component: PermitEmissionSummariesTableComponent;
  let fixture: ComponentFixture<TestComponent>;
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;

  class Page extends BasePage<TestComponent> {
    get rows() {
      return this.queryAll<HTMLDListElement>('tr').map((measurementDevice) =>
        Array.from(measurementDevice.querySelectorAll('td')).map((dd) => dd.textContent.trim()),
      );
    }

    get changeLinks(): HTMLAnchorElement[] {
      return this.queryAll<HTMLAnchorElement>('a').filter((el) => el.textContent.trim() === 'Change');
    }

    get deleteLinks(): HTMLAnchorElement[] {
      return this.queryAll<HTMLAnchorElement>('a').filter((el) => el.textContent.trim() === 'Delete');
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitEmissionSummariesTableComponent, TestComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();

    store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.debugElement.query(By.directive(PermitEmissionSummariesTableComponent)).componentInstance;
    page = new Page(fixture);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the data', () => {
    expect(page.rows).toEqual([
      [],
      ['13123124 White Spirit & SBP', 'S1 Boiler', 'The big Ref Emission point 1', '', 'ChangeDelete'],
    ]);

    expect(page.changeLinks.length).toBe(1);
    expect(page.deleteLinks.length).toBe(1);
  });
});
