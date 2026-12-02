import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitMeasurementEmissionPointCategoriesTableComponent } from './emission-point-categories-table.component';

describe('EmissionPointCategoriesTableComponent', () => {
  let component: PermitMeasurementEmissionPointCategoriesTableComponent;
  let fixture: ComponentFixture<PermitMeasurementEmissionPointCategoriesTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitMeasurementEmissionPointCategoriesTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitMeasurementEmissionPointCategoriesTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
