import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mockState } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';

import { ConnectionListSummaryTemplateComponent } from './connection-list-summary-template.component';

describe('ConnectionListSummaryTemplateComponent', () => {
  let component: ConnectionListSummaryTemplateComponent;
  let fixture: ComponentFixture<ConnectionListSummaryTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConnectionListSummaryTemplateComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideHttpClient(),
        provideRouter([]),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    const store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(ConnectionListSummaryTemplateComponent);
    fixture.componentRef.setInput('originalConnections', []);
    fixture.componentRef.setInput('connections', []);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
