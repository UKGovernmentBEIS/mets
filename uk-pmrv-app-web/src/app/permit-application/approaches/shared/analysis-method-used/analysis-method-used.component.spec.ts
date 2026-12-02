import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { of } from 'rxjs';

import { FindEmissionPointPipe } from '@permit-application/shared/pipes/find-emission-point.pipe';
import { FindSourceStreamPipe } from '@permit-application/shared/pipes/find-source-stream.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationOfCO2MonitoringApproach, TasksService } from 'pmrv-api';

import { ActivatedRouteStub, BasePage, mockClass } from '../../../../../testing';
import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../testing/mock-permit-apply-action';
import { mockPostBuild, mockState, mockStateBuild } from '../../../testing/mock-state';
import { PermitApproachCategoryTierAnalysisMethodUsedComponent } from './analysis-method-used.component';

describe('AnalysisMethodUsedComponent', () => {
  let component: PermitApproachCategoryTierAnalysisMethodUsedComponent;
  let fixture: ComponentFixture<PermitApproachCategoryTierAnalysisMethodUsedComponent>;

  let store: PermitApplicationStore<PermitApplicationState>;

  let page: Page;
  let router: Router;

  const tasksService = mockClass(TasksService);
  const route = new ActivatedRouteStub({ index: '0' }, null, {
    taskKey: 'monitoringApproaches.CALCULATION_CO2.sourceStreamCategoryAppliedTiers',
    statusKey: 'CALCULATION_CO2_Calorific',
    categoryTierStatusKey: 'CALCULATION_CO2',
  });
  const sourceStreamCategory = (
    mockPermitApplyPayload.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
  ).sourceStreamCategoryAppliedTiers[0].sourceStreamCategory;

  class Page extends BasePage<PermitApproachCategoryTierAnalysisMethodUsedComponent> {
    get paragraphs() {
      return this.queryAll<HTMLParagraphElement>('p');
    }

    get analysisMethodUsedRadios() {
      return this.queryAll<HTMLInputElement>('input[name$="analysisMethodUsed"]');
    }

    set analysis(value: string) {
      this.setInputValue('[name="analysisMethods.0.analysis"]', value);
    }

    set samplingFrequencyValue(value: string) {
      this.setInputValue('[name="analysisMethods.0.samplingFrequency"]', value);
    }

    get frequencyMeetsMinRequirementsRadios() {
      return this.queryAll<HTMLInputElement>('input[name$="analysisMethods.0.frequencyMeetsMinRequirements"]');
    }

    set laboratoryName(value: string) {
      this.setInputValue('[name="analysisMethods.0.laboratoryName"]', value);
    }

    get laboratoryAccreditedRadios() {
      return this.queryAll<HTMLInputElement>('input[name$="analysisMethods.0.laboratoryAccredited"]');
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
    fixture = TestBed.createComponent(PermitApproachCategoryTierAnalysisMethodUsedComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    router = TestBed.inject(Router);
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitApproachCategoryTierAnalysisMethodUsedComponent],
      providers: [
        FindSourceStreamPipe,
        FindEmissionPointPipe,
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: tasksService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  describe('for new entry', () => {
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
                    sourceStreamCategory,
                    netCalorificValue: {
                      exist: true,
                      tier: 'TIER_3',
                    },
                  },
                ],
              },
            },
          },
          {
            CALCULATION_CO2_Category: [true],
            CALCULATION_CO2_Calorific: [false],
            CALCULATION_CO2: [false],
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

    it('should submit a valid form', () => {
      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
      const navigateSpy = jest.spyOn(router, 'navigate');

      expect(page.errorSummary).toBeFalsy();

      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeTruthy();
      expect(page.errorSummaryErrorList).toEqual(['Select yes or no']);

      page.analysisMethodUsedRadios[1].click();
      fixture.detectChanges();
      expect(page.errorSummary).toBeFalsy();

      page.analysisMethodUsedRadios[0].click();
      fixture.detectChanges();

      expect(page.errorSummaryErrorList).toEqual([
        'Enter a method of analysis',
        'Select a sampling frequency',
        'Select yes or no',
        'Enter laboratory name',
        'Select yes or no',
      ]);

      page.analysis = 'analyze';
      page.frequencyMeetsMinRequirementsRadios[0].click();
      page.samplingFrequencyValue = 'CONTINUOUS';
      page.laboratoryName = 'Laboratory name';
      page.laboratoryAccreditedRadios[0].click();
      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith(
        mockPostBuild(
          {
            monitoringApproaches: {
              CALCULATION_CO2: {
                type: 'CALCULATION_CO2',
                sourceStreamCategoryAppliedTiers: [
                  {
                    sourceStreamCategory: (
                      mockState.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
                    ).sourceStreamCategoryAppliedTiers[0].sourceStreamCategory,
                    netCalorificValue: {
                      exist: true,
                      tier: 'TIER_3',
                      analysisMethodUsed: true,
                      analysisMethods: [
                        {
                          analysis: 'analyze',
                          files: [],
                          frequencyMeetsMinRequirements: true,
                          laboratoryAccredited: true,
                          laboratoryName: 'Laboratory name',
                          samplingFrequency: 'CONTINUOUS',
                          subParameter: null,
                        },
                      ],
                      defaultValueApplied: undefined,
                    },
                  },
                ],
              },
            },
          },
          {
            ...mockState.permitSectionsCompleted,
            CALCULATION_CO2_Category: [true],
            CALCULATION_CO2_Calorific: [true],
            CALCULATION_CO2: [false],
          },
        ),
      );
      expect(navigateSpy).toHaveBeenCalledWith(['../../'], { relativeTo: route });
    });
  });

  describe('for existing entry', () => {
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
                    sourceStreamCategory,
                    netCalorificValue: {
                      exist: true,
                      tier: 'TIER_3',
                      analysisMethodUsed: true,
                    },
                  },
                ],
              },
            },
          },
          {
            CALCULATION_CO2_Category: [true],
            CALCULATION_CO2_Calorific: [false],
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

    it('should fill the form', () => {
      expect(page.errorSummary).toBeFalsy();

      expect(page.analysisMethodUsedRadios.length).toEqual(2);
      expect(page.analysisMethodUsedRadios[0].checked).toBeTruthy();
      expect(page.analysisMethodUsedRadios[1].checked).toBeFalsy();
    });
  });
});
