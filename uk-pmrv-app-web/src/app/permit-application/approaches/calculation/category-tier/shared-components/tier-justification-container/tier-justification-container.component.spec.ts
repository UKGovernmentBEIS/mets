import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitCalculationSharedTierJustificationContainerComponent } from './tier-justification-container.component';

describe('TierJustificationContainerComponent', () => {
  let component: PermitCalculationSharedTierJustificationContainerComponent;
  let fixture: ComponentFixture<PermitCalculationSharedTierJustificationContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationSharedTierJustificationContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitCalculationSharedTierJustificationContainerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
