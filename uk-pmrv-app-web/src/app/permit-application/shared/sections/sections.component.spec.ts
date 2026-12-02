import { inputBinding, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitIssuanceStore } from '@permit-issuance/store/permit-issuance.store';
import { SharedModule } from '@shared/shared.module';

import { PermitApplicationStore } from '../../store/permit-application.store';
import {
  mockPermitCompletedReviewSectionsCompleted,
  mockPermitCompletePayload,
} from '../../testing/mock-permit-apply-action';
import { mockState } from '../../testing/mock-state';
import { TaskPipe } from '../pipes/task.pipe';
import { TaskStatusPipe } from '../pipes/task-status.pipe';
import { SectionsComponent } from './sections.component';

describe('SectionsComponent', () => {
  let component: SectionsComponent;
  let fixture: ComponentFixture<SectionsComponent>;
  let hostElement: HTMLElement;

  let store: PermitIssuanceStore;

  const createComponent = () => {
    fixture = TestBed.createComponent(SectionsComponent, { bindings: [inputBinding('hideSubmit', signal(true))] });
    component = fixture.componentInstance;
    hostElement = fixture.nativeElement;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SectionsComponent],
      imports: [SharedModule, TaskPipe, TaskStatusPipe],
      providers: [
        { provide: TaskStatusPipe },
        { provide: TaskPipe },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  describe('issuance submit', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitIssuanceStore);
      store.setState({
        ...mockState,
        ...mockPermitCompletePayload,
        requestTaskType: 'PERMIT_ISSUANCE_APPLICATION_SUBMIT',
        allowedRequestTaskActions: ['PERMIT_ISSUANCE_SAVE_APPLICATION'],
      });
      createComponent();
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display sections', () => {
      expect(
        Array.from(hostElement.querySelectorAll('li[app-task-item] .app-task-list__task-name')).map((section) =>
          section.textContent.trim(),
        ),
      ).toEqual([
        'Define permit type',
        'Installation details',
        'Fuels and equipment inventory',
        'Define monitoring approaches',
        'Measurement of CO2',
        'Fallback approach',
        'Measurement of nitrous oxide (N2O)',
        'Calculation of perfluorocarbons (PFC)',
        'Inherent CO2 emissions',
        'Procedures for transferred CO2 or N2O',
        'Uncertainty analysis',
        'Management procedures',
        'Confirm whether free allocation status applies',
        'Abbreviations and additional documents',
        'Confidentiality statement',
      ]);

      expect(
        Array.from(hostElement.querySelectorAll('li[app-task-item] .app-task-list__tag')).map((section) =>
          section.textContent.trim(),
        ),
      ).toEqual([
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
        'Completed',
      ]);
    });
  });

  describe('issuance amend sections not started', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitIssuanceStore);
      store.setState({
        ...mockState,
        ...mockPermitCompletePayload,
        reviewSectionsCompleted: mockPermitCompletedReviewSectionsCompleted,
        reviewGroupDecisions: {
          INSTALLATION_DETAILS: {
            type: 'OPERATOR_AMENDS_NEEDED',
            details: {
              requiredChanges: [{ reason: 'Changes required' }],
            },
          },
        },
        requestTaskType: 'PERMIT_ISSUANCE_APPLICATION_AMENDS_SUBMIT',
        allowedRequestTaskActions: ['PERMIT_ISSUANCE_SAVE_APPLICATION_AMEND'],
      });
      createComponent();
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display amend section', () => {
      expect(
        hostElement.querySelector('li[app-task-item][linktext="Amends needed for installation details"]'),
      ).toBeTruthy();

      expect(
        hostElement
          .querySelector('li[app-task-item][linktext="Amends needed for installation details"] .app-task-list__tag')
          .textContent.trim(),
      ).toEqual('Not started');
    });
  });

  describe('issuance amend sections completed', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitIssuanceStore);
      store.setState({
        ...mockState,
        ...mockPermitCompletePayload,
        permitSectionsCompleted: {
          ...mockPermitCompletePayload.permitSectionsCompleted,
          AMEND_details: [true],
        },
        reviewSectionsCompleted: mockPermitCompletedReviewSectionsCompleted,
        reviewGroupDecisions: {
          INSTALLATION_DETAILS: {
            type: 'OPERATOR_AMENDS_NEEDED',
            details: {
              requiredChanges: [{ reason: 'Changes required' }],
            },
          },
        },
        requestTaskType: 'PERMIT_ISSUANCE_APPLICATION_AMENDS_SUBMIT',
        allowedRequestTaskActions: ['PERMIT_ISSUANCE_SAVE_APPLICATION_AMEND'],
      });
      createComponent();
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display amend section', () => {
      expect(
        hostElement.querySelector('li[app-task-item][linktext="Amends needed for installation details"]'),
      ).toBeTruthy();

      expect(
        hostElement
          .querySelector('li[app-task-item][linktext="Amends needed for installation details"] .app-task-list__tag')
          .textContent.trim(),
      ).toEqual('Completed');
    });
  });
});
