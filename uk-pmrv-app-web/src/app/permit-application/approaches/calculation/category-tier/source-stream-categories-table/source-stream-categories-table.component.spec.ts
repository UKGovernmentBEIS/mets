import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermitCalculationSourceStreamCategoriesTableComponent } from './source-stream-categories-table.component';

describe('SourceStreamCategoriesTableComponent', () => {
  let component: PermitCalculationSourceStreamCategoriesTableComponent;
  let fixture: ComponentFixture<PermitCalculationSourceStreamCategoriesTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermitCalculationSourceStreamCategoriesTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PermitCalculationSourceStreamCategoriesTableComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
