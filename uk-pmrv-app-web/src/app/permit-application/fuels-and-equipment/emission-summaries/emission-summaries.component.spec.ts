import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';

import { of } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { TasksService } from 'pmrv-api';

import { BasePage, mockClass } from '../../../../testing';
import { PermitIssuanceStore } from '../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../testing/mock-permit-apply-action';
import { mockPostBuild, mockState } from '../../testing/mock-state';
import { PermitEmissionSummariesComponent } from './emission-summaries.component';

describe('EmissionSummariesComponent', () => {
  let component: PermitEmissionSummariesComponent;
  let fixture: ComponentFixture<PermitEmissionSummariesComponent>;
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;
  let router: Router;
  let route: ActivatedRoute;

  const tasksService = mockClass(TasksService);

  class Page extends BasePage<PermitEmissionSummariesComponent> {
    get submitButton(): HTMLButtonElement {
      return this.queryAll<HTMLButtonElement>('button[type="button"]').find(
        (button) => button.textContent.trim() === 'Continue',
      );
    }

    get addEmissionSummaryBtn(): HTMLButtonElement {
      return this.queryAll<HTMLButtonElement>('button[type="button"]').find(
        (button) => button.textContent.trim() === 'Add an emission summary',
      );
    }

    get addAnotherEmissionSummaryBtn(): HTMLButtonElement {
      return this.queryAll<HTMLButtonElement>('button[type="button"]').find(
        (button) => button.textContent.trim() === 'Add another emission summary',
      );
    }

    get emissionSummaries(): HTMLDListElement[] {
      return this.queryAll<HTMLDListElement>('tr');
    }

    get emissionSummariesTextContents(): string[][] {
      return this.emissionSummaries.map((emissionSummary) =>
        Array.from(emissionSummary.querySelectorAll('td')).map((dd) => dd.textContent.trim()),
      );
    }

    get errorSummaryLinks() {
      return Array.from(this.query<HTMLDivElement>('.govuk-error-summary')?.querySelectorAll('li') ?? []).map((item) =>
        item.textContent.trim(),
      );
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitEmissionSummariesComponent],
      providers: [
        provideRouter([]),
        { provide: TasksService, useValue: tasksService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PermitEmissionSummariesComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    store = TestBed.inject(PermitIssuanceStore);
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not allow actions if emission summaries task cannot start yet', () => {
    expect(page.submitButton).toBeFalsy();
    expect(page.addEmissionSummaryBtn).toBeFalsy();
    expect(page.addAnotherEmissionSummaryBtn).toBeFalsy();
    expect(page.emissionSummaries).toHaveLength(0);
  });

  it('should show add new emission summary button and hide complete button if task can start', () => {
    store.setState({
      ...store.getState(),
      permitSectionsCompleted: {
        sourceStreams: [true],
        emissionPoints: [true],
        emissionSources: [true],
        regulatedActivities: [true],
      },
    });
    fixture.detectChanges();

    expect(page.submitButton).toBeFalsy();
    expect(page.addEmissionSummaryBtn).toBeFalsy();
    expect(page.addAnotherEmissionSummaryBtn).toBeFalsy();
    expect(page.emissionSummaries).toHaveLength(0);

    store.setState({
      ...store.getState(),
      isEditable: true,
    });
    fixture.detectChanges();

    expect(page.addEmissionSummaryBtn).toBeTruthy();
  });

  it('should display the emission summaries', () => {
    store.setState(mockState);
    store.setState({
      ...store.getState(),
      permitSectionsCompleted: {
        sourceStreams: [true],
        emissionPoints: [true],
        emissionSources: [true],
        regulatedActivities: [true],
      },
    });
    fixture.detectChanges();

    expect(page.emissionSummariesTextContents).toEqual([
      [],
      [
        '13123124 White Spirit & SBP',
        'S1 BoilerS2 Boiler 2',
        'The big Ref Emission point 1Yet another reference Point taken!',
        'Combustion',
        'ChangeDelete',
      ],
    ]);
  });

  it('should submit the emission summary task and navigate to summary', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
    store.setState(mockState);
    store.setState({
      ...store.getState(),
      permitSectionsCompleted: {
        ...store.getState().permitSectionsCompleted,
        sourceStreams: [true],
        emissionPoints: [true],
        emissionSources: [true],
        regulatedActivities: [true],
      },
    });
    fixture.detectChanges();

    page.submitButton.click();
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([
      '‘Mineral oil refining’ must be included in your emission summaries',
      '‘33334 Lignite’ must be included in your emission summaries',
    ]);
    expect(navigateSpy).toHaveBeenCalledTimes(0);

    const newSummary = {
      sourceStream: '16236830126010.5957932377356623',
      emissionPoints: ['16236830126010.5957932377356623'],
      emissionSources: ['16245287634950.8123179433871819'],
      regulatedActivity: '16236817394240.1574963093314665',
    };
    store.setState({
      ...store.getState(),
      permit: {
        ...store.permit,
        emissionSummaries: [...store.permit.emissionSummaries, newSummary],
      },
    });
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([]);

    page.submitButton.click();

    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith(['../'], { relativeTo: route, state: { notification: true } });
    expect(store.payload.permitSectionsCompleted.emissionPoints).toEqual([true]);
    expect(store.permit.emissionPoints).toEqual(mockPermitApplyPayload.permit.emissionPoints);

    expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith(
      mockPostBuild(
        {
          ...mockPermitApplyPayload.permit,
          emissionSummaries: [...mockPermitApplyPayload.permit.emissionSummaries, newSummary],
        },
        {
          ...mockPermitApplyPayload.permitSectionsCompleted,
          ...{
            sourceStreams: [true],
            emissionPoints: [true],
            emissionSources: [true],
            regulatedActivities: [true],
            emissionSummaries: [true],
          },
        },
      ),
    );
  });

  it('should show errors when it needs review or is being submitted', () => {
    store.setState(mockState);
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([]);

    store.setState({
      ...store.getState(),
      permit: {
        ...store.permit,
        emissionPoints: [],
        emissionSummaries: [
          {
            ...store.permit.emissionSummaries[0],
            emissionPoints: [store.permit.emissionSummaries[0].emissionPoints[0]],
          },
        ],
      },
    });
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([
      'Select at least one emission point',
      '‘Mineral oil refining’ must be included in your emission summaries',
      '‘33334 Lignite’ must be included in your emission summaries',
    ]);
    expect(page.emissionSummariesTextContents).toEqual([
      [],
      [
        '13123124 White Spirit & SBP',
        'S1 BoilerS2 Boiler 2',
        'Select at least one emission point',
        'Combustion',
        'ChangeDelete',
      ],
    ]);

    store.setState({
      ...store.getState(),
      permit: {
        ...store.permit,
        emissionSources: [],
        emissionSummaries: [
          {
            ...store.permit.emissionSummaries[0],
            emissionSources: [store.permit.emissionSummaries[0].emissionSources[0]],
          },
        ],
      },
    });
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([
      'Select at least one emission point',
      'Select at least one emission source',
      '‘Mineral oil refining’ must be included in your emission summaries',
      '‘33334 Lignite’ must be included in your emission summaries',
    ]);
    expect(page.emissionSummariesTextContents).toEqual([
      [],
      [
        '13123124 White Spirit & SBP',
        'Select at least one emission source',
        'Select at least one emission point',
        'Combustion',
        'ChangeDelete',
      ],
    ]);

    store.setState(mockState);
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([]);

    page.submitButton.click();
    fixture.detectChanges();

    expect(page.errorSummaryLinks).toEqual([
      '‘Mineral oil refining’ must be included in your emission summaries',
      '‘33334 Lignite’ must be included in your emission summaries',
    ]);
  });
});
