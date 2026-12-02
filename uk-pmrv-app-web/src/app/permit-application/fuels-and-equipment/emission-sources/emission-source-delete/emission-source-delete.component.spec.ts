import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { of } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { ActivatedRouteStub, BasePage, mockClass } from '@testing';

import { TasksService } from 'pmrv-api';

import { PermitIssuanceStore } from '../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../testing/mock-permit-apply-action';
import { mockPostBuild, mockState } from '../../../testing/mock-state';
import { PermitEmissionSourceDeleteComponent } from './emission-source-delete.component';

describe('EmissionSourceDeleteComponent', () => {
  let component: PermitEmissionSourceDeleteComponent;
  let fixture: ComponentFixture<PermitEmissionSourceDeleteComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;
  let router: Router;
  let page: Page;

  const tasksService = mockClass(TasksService);
  const route = new ActivatedRouteStub({ sourceId: mockPermitApplyPayload.permit.emissionSources[0].id }, null, {
    permitTask: 'emissionSources',
  });

  class Page extends BasePage<PermitEmissionSourceDeleteComponent> {
    get header() {
      return this.query<HTMLHeadingElement>('h1');
    }

    get submitButton() {
      return this.queryAll<HTMLButtonElement>('button')[0];
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitEmissionSourceDeleteComponent],
      providers: [
        { provide: TasksService, useValue: tasksService },
        { provide: ActivatedRoute, useValue: route },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(PermitEmissionSourceDeleteComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the emission source name', () => {
    expect(page.header.textContent.trim()).toContain('S1 Boiler');
  });

  it('should delete the emission source', () => {
    expect(store.permit.emissionSources).toEqual(mockPermitApplyPayload.permit.emissionSources);

    tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
    const navigateSpy = jest.spyOn(router, 'navigate');
    const targetId = mockPermitApplyPayload.permit.emissionSources[0].id;
    const expectedEmissionSources = mockPermitApplyPayload.permit.emissionSources.filter(
      (source) => source.id !== targetId,
    );
    const expectedEmissionSummaries = mockPermitApplyPayload.permit.emissionSummaries.map((summary) => ({
      ...summary,
      emissionSources:
        summary.emissionSources.length > 1
          ? summary.emissionSources.filter((summarySourceId) => summarySourceId !== targetId)
          : summary.emissionSources,
    }));

    page.submitButton.click();

    expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
    expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith(
      mockPostBuild(
        { emissionSources: expectedEmissionSources, emissionSummaries: expectedEmissionSummaries },
        { emissionSources: [false] },
      ),
    );
    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(store.permit.emissionSources).toEqual(expectedEmissionSources);
    expect(store.permit.emissionSummaries).toEqual(expectedEmissionSummaries);
  });
});
