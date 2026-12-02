import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { FallbackMonitoringApproach } from 'pmrv-api';

import { BasePage } from '../../../../../../../testing';
import { PermitIssuanceStore } from '../../../../../../permit-issuance/store/permit-issuance.store';
import { SharedModule } from '../../../../../../shared/shared.module';
import { SharedPermitModule } from '../../../../../shared/shared-permit.module';
import { PermitApplicationState } from '../../../../../store/permit-application.state';
import { PermitApplicationStore } from '../../../../../store/permit-application.store';
import { mockPermitApplyPayload } from '../../../../../testing/mock-permit-apply-action';
import { mockState } from '../../../../../testing/mock-state';
import { CategorySummaryOverviewComponent } from './category-summary-overview.component';

describe('CategorySummaryOverviewComponent', () => {
  let component: CategorySummaryOverviewComponent;
  let fixture: ComponentFixture<CategorySummaryOverviewComponent>;
  let store: PermitApplicationStore<PermitApplicationState>;
  let page: Page;

  const sourceStream = (mockPermitApplyPayload.permit.monitoringApproaches.FALLBACK as FallbackMonitoringApproach)
    .sourceStreamCategoryAppliedTiers[0].sourceStreamCategory;
  class Page extends BasePage<CategorySummaryOverviewComponent> {
    get summaryDefinitions() {
      return this.queryAll('dd').map((row) => row.textContent.trim());
    }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule, SharedPermitModule, CategorySummaryOverviewComponent],
      providers: [
        provideRouter([]),
        {
          provide: PermitApplicationStore,
          useExisting: PermitIssuanceStore,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    store = TestBed.inject(PermitApplicationStore);
    store.setState(mockState);
    fixture = TestBed.createComponent(CategorySummaryOverviewComponent);
    component = fixture.componentInstance;

    page = new Page(fixture);
    fixture.componentRef?.setInput('sourceStreamCategory', sourceStream);
    fixture.detectChanges();
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the source stream category summary', () => {
    expect(page.summaryDefinitions).toEqual([
      '13123124 White Spirit & SBP: Major',
      'S1 Boiler',
      '23.8 tonnes',
      'ref1, Ultrasonic meter, Specified uncertainty ±2.0%',
    ]);
  });
});
