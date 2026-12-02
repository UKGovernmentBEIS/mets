import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { of } from 'rxjs';

import { SharedModule } from '@shared/shared.module';
import { ActivatedRouteStub, asyncData, BasePage, mockClass } from '@testing';

import {
  PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload,
  RequestTaskAttachmentsHandlingService,
  TasksService,
} from 'pmrv-api';

import { PermitIssuanceStore } from '../../../permit-issuance/store/permit-issuance.store';
import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';
import { mockReviewState } from '../../testing/mock-state';
import { SharedPermitModule } from '../shared-permit.module';
import { ReviewGroupDecisionComponent } from './review-group-decision.component';

describe('ReviewGroupDecisionComponent', () => {
  let page: Page;
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;
  let router: Router;

  const attachmentService = mockClass(RequestTaskAttachmentsHandlingService);
  const tasksService = mockClass(TasksService);
  const route = new ActivatedRouteStub(
    {},
    {},
    {
      groupKey: 'MONITORING_METHODOLOGY_PLAN',
    },
  );

  @Component({
    standalone: false,
    template: `
      <app-review-group-decision [canEdit]="canEdit" [groupKey]="groupKey"></app-review-group-decision>
    `,
  })
  class TestComponent {
    canEdit = true;
    groupKey: PermitIssuanceSaveReviewGroupDecisionRequestTaskActionPayload['group'] = 'MONITORING_METHODOLOGY_PLAN';
  }

  class Page extends BasePage<TestComponent> {
    get errorSummary() {
      return this.query<HTMLDivElement>('.govuk-error-summary');
    }
    get errorSummaryErrorList() {
      return Array.from(this.errorSummary.querySelectorAll('li')).map((item) => item.textContent.trim());
    }
    get submitFormButton() {
      return this.queryAll<HTMLButtonElement>('button').slice(-1).pop();
    }
    get changeLink() {
      return this.query<HTMLLinkElement>('a');
    }
    get acceptDecisionOption() {
      return this.query<HTMLInputElement>('#decision-option0');
    }
    get rejectDecisionOption() {
      return this.query<HTMLInputElement>('#decision-option1');
    }
    get operatorAmendsNeededDecisionOption() {
      return this.query<HTMLInputElement>('#decision-option2');
    }
    get reviewNotesValue() {
      return this.getInputValue('#notes');
    }
    set reviewNotesValue(value: string) {
      this.setInputValue('#notes', value);
    }
    get requiredChangesValue() {
      return this.getInputValue('#requiredChanges.0.reason');
    }
    set requiredChangesValue(value: string) {
      this.setInputValue('#requiredChanges.0.reason', value);
    }
    get filesText() {
      return this.queryAll<HTMLDivElement>('.moj-multi-file-upload__message');
    }
    set fileValue(value: any) {
      this.setInputValue('input[type="file"]', value);
    }
    get fileLabel() {
      return this.query<HTMLButtonElement>('#l\\.requiredChanges\\.0\\.files');
    }
    get summaryPairText() {
      return Array.from(this.queryAll<HTMLDivElement>('.govuk-summary-list__row'))
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .filter(([, data]) => !!data)
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
    get changeDecisionLink() {
      return this.query<HTMLAnchorElement>('dd a');
    }
  }

  const createComponent = () => {
    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    router = TestBed.inject(Router);
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TestComponent, ReviewGroupDecisionComponent],
      imports: [SharedModule, SharedPermitModule],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: tasksService },
        { provide: RequestTaskAttachmentsHandlingService, useValue: attachmentService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  describe('for unsubmitted review decision group without decision data', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState({
        ...mockReviewState,
        permitSectionsCompleted: {
          monitoringMethodologyPlans: [true],
        },
      });
    });

    beforeEach(createComponent);

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should submit a valid form and emit the decision', () => {
      const navigateSpy = jest.spyOn(router, 'navigate');

      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));

      expect(page.errorSummary).toBeFalsy();
      expect(page.acceptDecisionOption.checked).toBe(false);
      expect(page.rejectDecisionOption.checked).toBe(false);
      expect(page.operatorAmendsNeededDecisionOption.checked).toBe(false);

      page.submitFormButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeTruthy();
      expect(page.errorSummaryErrorList).toEqual(['Select a decision for this review group']);

      page.operatorAmendsNeededDecisionOption.click();
      page.submitFormButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeTruthy();
      expect(page.errorSummaryErrorList).toEqual(['Enter the change required by the operator']);

      page.acceptDecisionOption.click();
      page.submitFormButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith({
        requestTaskActionType: 'PERMIT_ISSUANCE_SAVE_REVIEW_GROUP_DECISION',
        requestTaskId: 237,
        requestTaskActionPayload: {
          payloadType: 'PERMIT_ISSUANCE_SAVE_REVIEW_GROUP_DECISION_PAYLOAD',
          group: 'MONITORING_METHODOLOGY_PLAN',
          decision: {
            type: 'ACCEPTED',
            details: {
              notes: null,
            },
          },
          reviewSectionsCompleted: {
            MONITORING_METHODOLOGY_PLAN: true,
          },
        },
      });
      expect(page.summaryPairText).toEqual([['Decision status', 'Accepted']]);
      expect(navigateSpy).toHaveBeenCalledWith(['../../'], { relativeTo: route });
    });

    it('should submit a valid form with file and emit the decision', async () => {
      const navigateSpy = jest.spyOn(router, 'navigate');

      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
      attachmentService.uploadRequestTaskAttachment.mockReturnValue(
        asyncData<any>(new HttpResponse({ body: { uuid: 'xzy' } })),
      );

      page.operatorAmendsNeededDecisionOption.click();
      fixture.detectChanges();

      page.reviewNotesValue = 'Review notes';
      page.requiredChangesValue = 'Changes Required';

      const file = new File(['some content'], 'new-file.txt');
      page.fileValue = [file];
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(page.filesText.map((row) => row.textContent.trim())).toEqual(['new-file.txt has been uploaded']);
      expect(attachmentService.uploadRequestTaskAttachment).toHaveBeenCalledWith(
        {
          requestTaskActionType: 'PERMIT_ISSUANCE_UPLOAD_REVIEW_GROUP_DECISION_ATTACHMENT',
          requestTaskId: mockReviewState.requestTaskId,
        },
        file,
        'events',
        true,
      );
      expect(page.fileLabel.textContent).toBe('Upload a different file');

      page.submitFormButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith({
        requestTaskActionType: 'PERMIT_ISSUANCE_SAVE_REVIEW_GROUP_DECISION',
        requestTaskId: 237,
        requestTaskActionPayload: {
          payloadType: 'PERMIT_ISSUANCE_SAVE_REVIEW_GROUP_DECISION_PAYLOAD',
          group: 'MONITORING_METHODOLOGY_PLAN',
          decision: {
            type: 'OPERATOR_AMENDS_NEEDED',
            details: {
              notes: 'Review notes',
              requiredChanges: [
                {
                  files: ['xzy'],
                  reason: 'Changes Required',
                },
              ],
            },
          },
          reviewSectionsCompleted: {
            MONITORING_METHODOLOGY_PLAN: true,
          },
        },
      });

      expect(page.summaryPairText).toEqual([
        ['Decision status', 'Operator amends needed'],
        ['Changes required by operator', '1. Changes Required new-file.txt'],
        ['Notes', 'Review notes'],
      ]);
      expect(navigateSpy).toHaveBeenCalledWith(['../../'], { relativeTo: route });
    });
  });

  describe('for submitted review decision group with decision data', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState({
        ...mockReviewState,
        reviewGroupDecisions: {
          MONITORING_METHODOLOGY_PLAN: {
            type: 'ACCEPTED',
            details: {
              notes: 'Review notes',
            },
          },
        },
        reviewSectionsCompleted: {
          MONITORING_METHODOLOGY_PLAN: true,
        },
        permitSectionsCompleted: {
          monitoringMethodologyPlans: [true],
        },
      });
    });

    beforeEach(createComponent);

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display change link', () => {
      expect(page.changeDecisionLink).toBeTruthy();
    });

    it('should change and submit new decision', () => {
      const navigateSpy = jest.spyOn(router, 'navigate');

      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));

      expect(page.errorSummary).toBeFalsy();

      page.changeLink.click();
      fixture.detectChanges();

      page.rejectDecisionOption.click();
      page.submitFormButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith({
        requestTaskActionType: 'PERMIT_ISSUANCE_SAVE_REVIEW_GROUP_DECISION',
        requestTaskId: 237,
        requestTaskActionPayload: {
          payloadType: 'PERMIT_ISSUANCE_SAVE_REVIEW_GROUP_DECISION_PAYLOAD',
          group: 'MONITORING_METHODOLOGY_PLAN',
          decision: {
            type: 'REJECTED',
            details: {
              notes: 'Review notes',
            },
          },
          reviewSectionsCompleted: {
            MONITORING_METHODOLOGY_PLAN: true,
          },
        },
      });
      expect(navigateSpy).toHaveBeenCalledWith(['../../'], { relativeTo: route });
    });

    it('should show decision summary list', () => {
      expect(page.errorSummary).toBeFalsy();

      expect(page.summaryPairText).toEqual([
        ['Decision status', 'Accepted'],
        ['Notes', 'Review notes'],
      ]);
    });
  });

  describe('for submitted review decision group with decision data', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState({
        ...mockReviewState,
        reviewGroupDecisions: {
          MONITORING_METHODOLOGY_PLAN: {
            type: 'ACCEPTED',
            details: {
              notes: 'Review notes',
            },
          },
        },
        reviewSectionsCompleted: {
          MONITORING_METHODOLOGY_PLAN: true,
        },
        permitSectionsCompleted: {
          monitoringMethodologyPlans: [true],
        },
      });
    });

    beforeEach(createComponent);

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should not display change link', () => {
      component.canEdit = false;
      fixture.detectChanges();
      expect(page.changeDecisionLink).toBeNull();
    });
  });
});
