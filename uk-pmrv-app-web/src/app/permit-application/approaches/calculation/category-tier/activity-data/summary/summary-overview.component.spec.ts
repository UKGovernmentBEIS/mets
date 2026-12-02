import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { MeasurementDevicesTypePipe } from '@permit-application/shared/pipes/measurement-devices-type.pipe';
import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { CalculationOfCO2MonitoringApproach } from 'pmrv-api';

import { ActivatedRouteStub, BasePage } from '../../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../../permit-issuance/store/permit-issuance.store';
import { mockPermitApplyPayload } from '../../../../../testing/mock-permit-apply-action';
import { mockStateBuild } from '../../../../../testing/mock-state';
import { PermitCalculationActivityDataSummaryOverviewComponent } from './summary-overview.component';

describe('SummaryOverviewComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitCalculationActivityDataSummaryOverviewComponent;
  let fixture: ComponentFixture<PermitCalculationActivityDataSummaryOverviewComponent>;
  let page: Page;

  const route = new ActivatedRouteStub({ index: '0' }, null, { statusKey: 'CALCULATION_CO2_Activity_Data' });
  const sourceStreamCategory = (
    mockPermitApplyPayload.permit.monitoringApproaches.CALCULATION_CO2 as CalculationOfCO2MonitoringApproach
  ).sourceStreamCategoryAppliedTiers[0].sourceStreamCategory;

  class Page extends BasePage<PermitCalculationActivityDataSummaryOverviewComponent> {
    get answers() {
      return this.queryAll<HTMLDivElement>('.govuk-summary-list__row')
        .map((row) => [row.querySelector('dt'), row.querySelector('dd')])
        .map((pair) => pair.map((element) => element.textContent.trim()));
    }
  }

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitCalculationActivityDataSummaryOverviewComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', {
      measurementDevicesOrMethods: ['16236817394240.1574963093314700'],
      tier: 'TIER_4',
      uncertainty: 'LESS_OR_EQUAL_5_0',
    });
    page = new Page(fixture);
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationActivityDataSummaryOverviewComponent],
      providers: [
        MeasurementDevicesTypePipe,
        { provide: ActivatedRoute, useValue: route },
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  describe('for activity data with highest required tier', () => {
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
                      tier: 'TIER_4',
                      uncertainty: 'LESS_OR_EQUAL_5_0',
                    },
                  },
                ],
              },
            },
          },
          {},
        ),
      );
    });

    beforeEach(() => {
      createComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should display summary list', () => {
      expect(page.answers).toEqual([
        ['Measurement devices or methods used', 'ref1, Ultrasonic meter, Specified uncertainty ±2.0%'],
        ['Overall metering uncertainty', '5% or less'],
        ['Tier applied', 'Tier 4'],
      ]);
    });
  });
});
