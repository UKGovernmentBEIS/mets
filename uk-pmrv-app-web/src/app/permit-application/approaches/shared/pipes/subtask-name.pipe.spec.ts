import { PermitApproachCategoryTierSubtaskNamePipe } from './subtask-name.pipe';

describe('SubtaskNamePipe', () => {
  let pipe: PermitApproachCategoryTierSubtaskNamePipe;

  beforeEach(async () => {
    pipe = new PermitApproachCategoryTierSubtaskNamePipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should transform value', () => {
    expect(pipe.transform('CALCULATION_CO2_Calorific')).toEqual('Net calorific value');
    expect(pipe.transform('CALCULATION_CO2_Emission_Factor')).toEqual('Emission factor');
    expect(pipe.transform('CALCULATION_CO2_Oxidation_Factor')).toEqual('Oxidation factor');
    expect(pipe.transform('CALCULATION_CO2_Carbon_Content')).toEqual('Carbon content');
    expect(pipe.transform('CALCULATION_CO2_Conversion_Factor')).toEqual('Conversion factor');
    expect(pipe.transform('CALCULATION_CO2_Biomass_Fraction')).toEqual('Biomass fraction');
  });
});
