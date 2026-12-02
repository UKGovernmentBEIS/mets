import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PermitCalculationSharedTierContainerComponent } from './tier-container.component';

describe('TierContainerComponent', () => {
  let component: PermitCalculationSharedTierContainerComponent;
  let fixture: ComponentFixture<PermitCalculationSharedTierContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationSharedTierContainerComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitCalculationSharedTierContainerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
