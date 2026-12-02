import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitMeasurementHintComponent } from './hint.component';

describe('HintComponent', () => {
  let component: PermitMeasurementHintComponent;
  let fixture: ComponentFixture<PermitMeasurementHintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementHintComponent],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(PermitMeasurementHintComponent);
    component = fixture.componentInstance;
  }

  beforeEach(createComponent);

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
