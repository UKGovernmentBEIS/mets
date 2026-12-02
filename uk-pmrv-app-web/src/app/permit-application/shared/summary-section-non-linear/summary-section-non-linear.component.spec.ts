import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { PermitApplicationState } from '@permit-application/store/permit-application.state';
import { PermitApplicationStore } from '@permit-application/store/permit-application.store';
import { mockPermitApplyPayload } from '@permit-application/testing/mock-permit-apply-action';
import { mockStateBuild } from '@permit-application/testing/mock-state';
import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { SummarySectionNonLinearComponent } from './summary-section-non-linear.component';

describe('SummarySectionNonLinearComponent', () => {
  let component: SummarySectionNonLinearComponent;
  let fixture: ComponentFixture<SummarySectionNonLinearComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummarySectionNonLinearComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();

    store = TestBed.inject(PermitApplicationStore);
    store.setState(
      mockStateBuild({
        ...mockPermitApplyPayload.permit,
      }),
    );

    fixture = TestBed.createComponent(SummarySectionNonLinearComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isEditable', true);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render the heading', () => {
    fixture.componentRef.setInput('heading', 'Monitoring plan');
    fixture.detectChanges();

    const heading = fixture.debugElement.query(By.css('h2'));
    expect(heading.nativeElement.textContent.trim()).toBe('Monitoring plan');
  });

  it('should show the status tag and "Enter information" link when status is not complete', () => {
    fixture.componentRef.setInput('status', 'not started');
    fixture.componentRef.setInput('link', '/some/link');
    fixture.detectChanges();

    const statusTag = fixture.debugElement.query(By.css('app-task-status-tag'));
    const link = fixture.debugElement.query(By.css('a'));

    expect(statusTag).toBeTruthy();
    expect(link).toBeTruthy();
    expect(link.nativeElement.textContent.trim()).toBe('Enter information');
  });

  it('should hide the status tag and link, and project content, when status is complete', () => {
    fixture.componentRef.setInput('status', 'complete' as TaskItemStatus);
    fixture.detectChanges();

    const statusTag = fixture.debugElement.query(By.css('app-task-status-tag'));
    const link = fixture.debugElement.query(By.css('a'));

    expect(statusTag).toBeFalsy();
    expect(link).toBeFalsy();
  });
});
