import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { of } from 'rxjs';

import { ApproachTaskPipe } from '@permit-application/approaches/approach-task.pipe';
import { FindSourceStreamPipe } from '@permit-application/shared/pipes/find-source-stream.pipe';
import { MeasurementDevicesTypePipe } from '@permit-application/shared/pipes/measurement-devices-type.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationOfCO2MonitoringApproach, TasksService } from 'pmrv-api';

import { ActivatedRouteStub, BasePage, mockClass } from '../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../../testing/mock-permit-apply-action';
import { mockPostBuild, mockStateBuild } from '../../../../testing/mock-state';
import { PermitCalculationActivityDataComponent } from './activity-data.component';

describe('ActivityDataComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitCalculationActivityDataComponent;
  let fixture: ComponentFixture<PermitCalculationActivityDataComponent>;
  let page: Page;
  let router: Router;
  const tasksService = mockClass(TasksService);
  const route = new ActivatedRouteStub({ index: '0' }, null, {
    taskKey: 'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
    statusKey: 'CALCULATION_CO2_Activity_Data',
  });
  const sourceStreamCategory = (
    mockPermitApplyPayload.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
  ).sourceStreamCategoryAppliedTiers[0].sourceStreamCategory;

  class Page extends BasePage<PermitCalculationActivityDataComponent> {
    get paragraphs() {
      return this.queryAll<HTMLParagraphElement>('p');
    }

    get measurementDevicesOrMethods() {
      return this.fixture.componentInstance.form.get('measurementDevicesOrMethods').value;
    }

    set measurementDevicesOrMethods(value: string[]) {
      this.fixture.componentInstance.form.get('measurementDevicesOrMethods').setValue(value);
    }

    get uncertainty() {
      return this.fixture.componentInstance.form.get('uncertainty');
    }

    get tierRadios() {
      return this.queryAll<HTMLInputElement>('input[name$="tier"]');
    }

    get isHighestTierRequiredOptions() {
      return this.queryAll<HTMLInputElement>('input[name$="isHighestRequiredTier"]');
    }

    get continueButton() {
      return this.query<HTMLButtonElement>('button[type="submit"]');
    }

    get errorSummary() {
      return this.query<HTMLDivElement>('.govuk-error-summary');
    }

    get errorSummaryErrorList() {
      return Array.from(this.query<HTMLDivElement>('.govuk-error-summary').querySelectorAll('a')).map((anchor) =>
        anchor.textContent.trim(),
      );
    }
  }

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitCalculationActivityDataComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    router = TestBed.inject(Router);
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationActivityDataComponent],
      providers: [
        ApproachTaskPipe,
        FindSourceStreamPipe,
        MeasurementDevicesTypePipe,
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: tasksService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  describe('task prerequisites not completed', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState(
        mockStateBuild({
          monitoringApproaches: {
            CALCULATION_CO2: {
              sourceStreamCategoryAppliedTiers: [],
            },
          },
        }),
      );
    });

    beforeEach(() => {
      createComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display the can not start page', () => {
      expect(
        page.paragraphs.find((p) => p.textContent.trim() === 'Other tasks must be completed before you can start:'),
      ).toBeTruthy();
    });
  });

  describe('for new activity data', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState(
        mockStateBuild(
          {
            monitoringApproaches: {
              CALCULATION_CO2: {
                type: 'CALCULATION_CO2',
                sourceStreamCategoryAppliedTiers: [
                  {
                    sourceStreamCategory: sourceStreamCategory,
                  },
                ],
              },
            },
          },
          {
            measurementDevicesOrMethods: [true],
            CALCULATION_CO2_Category: [true],
            CALCULATION_CO2_Activity_Data: [false],
          },
        ),
      );
    });

    beforeEach(() => {
      createComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should submit a valid form and navigate correctly', () => {
      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
      const navigateSpy = jest.spyOn(router, 'navigate');

      expect(page.errorSummary).toBeFalsy();

      expect(page.tierRadios.length).toEqual(5);
      page.tierRadios.every((option) => expect(option.checked).toBeFalsy());

      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeTruthy();
      expect(page.errorSummaryErrorList).toEqual([
        'Select at least one measurement device',
        'Select an overall metering uncertainty',
        'Select a tier',
      ]);

      page.measurementDevicesOrMethods = [mockPermitApplyPayload.permit.measurementDevicesOrMethods[0].id];
      page.uncertainty.setValue('LESS_OR_EQUAL_2_5');
      page.tierRadios[0].click();
      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith(
        mockPostBuild(
          {
            monitoringApproaches: {
              ...store.getState().permit.monitoringApproaches,
              CALCULATION_CO2: {
                ...store.getState().permit.monitoringApproaches.CALCULATION_CO2,
                sourceStreamCategoryAppliedTiers: [
                  {
                    sourceStreamCategory: sourceStreamCategory,
                    activityData: {
                      isHighestRequiredTier: undefined,
                      measurementDevicesOrMethods: ['16236817394240.1574963093314700'],
                      uncertainty: 'LESS_OR_EQUAL_2_5',
                      tier: 'TIER_4',
                      noHighestRequiredTierJustification: null,
                    },
                  },
                ],
              },
            },
          },
          {
            ...store.getState().permitSectionsCompleted,
            CALCULATION_CO2_Activity_Data: [true],
          },
        ),
      );
      expect(navigateSpy).toHaveBeenCalledWith(['../'], { relativeTo: route });
    });
  });

  describe('for existing activity data', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitApplicationStore);
      store.setState(
        mockStateBuild(
          {
            monitoringApproaches: {
              CALCULATION_CO2: {
                type: 'CALCULATION_CO2',
                sourceStreamCategoryAppliedTiers: [
                  {
                    sourceStreamCategory: sourceStreamCategory,
                    activityData: {
                      measurementDevicesOrMethods: ['16236817394240.1574963093314700'],
                      uncertainty: 'LESS_OR_EQUAL_2_5',
                      tier: 'TIER_4',
                    },
                  },
                ],
              },
            },
          },
          {
            measurementDevicesOrMethods: [true],
            CALCULATION_CO2_Category: [true],
            CALCULATION_CO2_Activity_Data: [false],
          },
        ),
      );
    });

    beforeEach(() => {
      createComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display exisitng activity data', () => {
      expect(page.errorSummary).toBeFalsy();

      expect(page.tierRadios.length).toEqual(5);
      expect(page.tierRadios[0].checked).toBeTruthy();
      expect(page.tierRadios[1].checked).toBeFalsy();
      expect(page.tierRadios[2].checked).toBeFalsy();
      expect(page.tierRadios[3].checked).toBeFalsy();
      expect(page.isHighestTierRequiredOptions.length).toEqual(0);
    });

    it('should submit a valid form and navigate correctly', () => {
      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
      const navigateSpy = jest.spyOn(router, 'navigate');

      expect(page.errorSummary).toBeFalsy();

      fixture.detectChanges();
      expect(page.tierRadios.length).toEqual(5);

      page.tierRadios[1].click();
      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeTruthy();
      expect(page.errorSummaryErrorList).toEqual(['Select yes or no']);

      expect(page.isHighestTierRequiredOptions.length).toEqual(2);
      page.isHighestTierRequiredOptions[0].click();
      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith(
        mockPostBuild(
          {
            monitoringApproaches: {
              ...store.getState().permit.monitoringApproaches,
              CALCULATION_CO2: {
                ...store.getState().permit.monitoringApproaches.CALCULATION_CO2,
                sourceStreamCategoryAppliedTiers: [
                  {
                    sourceStreamCategory: sourceStreamCategory,
                    activityData: {
                      measurementDevicesOrMethods: ['16236817394240.1574963093314700'],
                      tier: 'TIER_3',
                      uncertainty: 'LESS_OR_EQUAL_2_5',
                      isHighestRequiredTier: true,
                      noHighestRequiredTierJustification: null,
                    },
                  },
                ],
              },
            },
          },
          {
            ...store.getState().permitSectionsCompleted,
            CALCULATION_CO2_Activity_Data: [true],
          },
        ),
      );
      expect(navigateSpy).toHaveBeenCalledWith(['../'], { relativeTo: route });
    });
  });
});
