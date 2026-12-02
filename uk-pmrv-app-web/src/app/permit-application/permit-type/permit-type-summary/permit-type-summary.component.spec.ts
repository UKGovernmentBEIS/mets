import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';

import { PermitIssuanceStore } from '../../../permit-issuance/store/permit-issuance.store';
import { mockState } from '../../testing/mock-state';
import { PermitTypeSummaryComponent } from './permit-type-summary.component';

describe('PermitTypeSummaryComponent', () => {
  let store: PermitApplicationStore<PermitApplicationState>;
  let component: PermitTypeSummaryComponent;
  let fixture: ComponentFixture<PermitTypeSummaryComponent>;

  const createComponent = () => {
    fixture = TestBed.createComponent(PermitTypeSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    jest.clearAllMocks();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitTypeSummaryComponent],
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
    store = TestBed.inject(PermitIssuanceStore);
    store.setState(mockState);

    createComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
