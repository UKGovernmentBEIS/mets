import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { of } from 'rxjs';

import { TasksService } from 'pmrv-api';

import { ActivatedRouteStub, BasePage, mockClass } from '../../../../testing';
import { PermitIssuanceStore } from '../../../permit-issuance/store/permit-issuance.store';
import { SharedModule } from '../../../shared/shared.module';
import { SharedPermitModule } from '../../shared/shared-permit.module';
import { PermitApplicationState } from '../../store/permit-application.state';
import { PermitApplicationStore } from '../../store/permit-application.store';
import { mockPostBuild, mockState, mockStateBuild } from '../../testing/mock-state';
import { AddPhysicalPartComponent } from './add-physical-part.component';

describe('AddPhysicalPartComponent', () => {
  let page: Page;
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: AddPhysicalPartComponent;
  let activatedRoute: ActivatedRoute;
  let router: Router;
  let fixture: ComponentFixture<AddPhysicalPartComponent>;

  const route = new ActivatedRouteStub({}, {}, { permitTask: 'monitoringMethodologyPlans' });

  class Page extends BasePage<AddPhysicalPartComponent> {
    get itemName() {
      return this.getInputValue('#itemName');
    }

    set itemName(value: string) {
      this.setInputValue('#itemName', value);
    }

    get checkboxes() {
      return this.queryAll<HTMLInputElement>('.govuk-checkboxes__input');
    }

    get continueButton() {
      return this.query<HTMLButtonElement>('button[type="submit"]');
    }
    get errorSummary() {
      return this.query<HTMLDivElement>('.govuk-error-summary');
    }
  }

  const tasksService = mockClass(TasksService);
  const createComponent = () => {
    fixture = TestBed.createComponent(AddPhysicalPartComponent);
    component = fixture.componentInstance;
    page = new Page(fixture);
    activatedRoute = TestBed.inject(ActivatedRoute);
    router = TestBed.inject(Router);
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule, SharedPermitModule, AddPhysicalPartComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: TasksService, useValue: tasksService },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  describe('for new part', () => {
    beforeEach(() => {
      store = TestBed.inject(PermitIssuanceStore);
      store.setState(
        mockStateBuild(
          {
            monitoringMethodologyPlans: {
              exist: true,
              plans: ['e227ea8a-778b-4208-9545-e108ea66c114'],
              digitizedPlan: {
                subInstallations: [
                  {
                    subInstallationNo: '0',
                    subInstallationType: 'PRIMARY_ALUMINIUM',
                  },
                  {
                    subInstallationNo: '1',
                    subInstallationType: 'ADIPIC_ACID',
                  },
                ],
                methodTask: {
                  physicalPartsAndUnitsAnswer: true,
                },
              },
            },
          },
          {
            monitoringMethodologyPlans: [true],
            mmpMethods: [false],
            MMP_SUB_INSTALLATION_Product_Benchmark: [true, true],
          },
        ),
      );
    });
    beforeEach(createComponent);

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should submit a valid form', () => {
      expect(page.errorSummary).toBeFalsy();

      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeTruthy();

      tasksService.processRequestTaskAction.mockReturnValueOnce(of({}));
      const navigateSpy = jest.spyOn(router, 'navigate');

      page.itemName = 'description';
      page.checkboxes[0].click();
      page.checkboxes[1].click();
      fixture.detectChanges();
      page.continueButton.click();
      fixture.detectChanges();

      expect(page.errorSummary).toBeFalsy();

      expect(tasksService.processRequestTaskAction).toHaveBeenCalledTimes(1);
      expect(tasksService.processRequestTaskAction).toHaveBeenCalledWith(
        mockPostBuild(
          {
            monitoringMethodologyPlans: {
              exist: true,
              plans: ['e227ea8a-778b-4208-9545-e108ea66c114'],
              digitizedPlan: {
                subInstallations: [
                  {
                    subInstallationNo: '0',
                    subInstallationType: 'PRIMARY_ALUMINIUM',
                  },
                  {
                    subInstallationNo: '1',
                    subInstallationType: 'ADIPIC_ACID',
                  },
                ],
                methodTask: {
                  physicalPartsAndUnitsAnswer: true,
                  connections: [
                    {
                      itemId: '0',
                      itemName: 'description',
                      subInstallations: ['PRIMARY_ALUMINIUM', 'ADIPIC_ACID'],
                    },
                  ],
                },
              },
            },
          },
          {
            ...mockState.permitSectionsCompleted,
            monitoringMethodologyPlans: [true],
            mmpMethods: [false],
            MMP_METHODS: [false],
            MMP_SUB_INSTALLATION_Product_Benchmark: [true, true],
          },
        ),
      );

      expect(navigateSpy).toHaveBeenCalledTimes(1);
      expect(navigateSpy).toHaveBeenCalledWith(['../'], {
        relativeTo: activatedRoute,
        state: { notification: true },
      });
    });
  });
});
