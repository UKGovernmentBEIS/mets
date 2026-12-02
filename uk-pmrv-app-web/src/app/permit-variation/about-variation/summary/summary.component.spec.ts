import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitApplicationStore } from '../../../permit-application/store/permit-application.store';
import { PermitVariationStore } from '../../store/permit-variation.store';
import { PermitVariationAboutSummaryComponent } from './summary.component';

describe('SummaryComponent', () => {
  let component: PermitVariationAboutSummaryComponent;
  let fixture: ComponentFixture<PermitVariationAboutSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitVariationAboutSummaryComponent],
      providers: [
        {
          provide: PermitApplicationStore,
          useExisting: PermitVariationStore,
        },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PermitVariationAboutSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
