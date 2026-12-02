import { roundHalfUp, roundNationalInventoryEntry, roundRegionalNaturalGasEntry } from './emission-factors.format';

describe('roundHalfUp', () => {
  it.each([
    ['0.98279579835573494', '0.982795798355735'],
    ['0.0373929928239764', '0.037392992823976'],
    ['1.0000000000000005', '1.000000000000001'],
    ['1.0000000000000004', '1'],
    ['9.9999999999999995', '10'],
    ['0.0162000000000000001', '0.0162'],
    ['-1.0000000000000005', '-1.000000000000001'],
    ['-0.0000000000000004', '0'],
  ])('rounds %s half up to 15 decimals as %s', (value, expected) => {
    expect(roundHalfUp(value)).toEqual(expected);
  });

  it('rounds the value as text, unaffected by floating point errors', () => {
    expect(roundHalfUp('1.00005', 4)).toEqual('1.0001');
    expect(roundHalfUp('2.67505', 4)).toEqual('2.6751');
  });

  it.each([['29.8'], ['1.0'], ['56.5210'], ['42'], ['93.8930718668602'], ['0.016200000000000']])(
    'keeps %s, which has 15 decimals or fewer, unchanged',
    (value) => {
      expect(roundHalfUp(value)).toEqual(value);
    },
  );

  it.each([
    ['1.5', '2'],
    ['1.4', '1'],
    ['9.5', '10'],
    ['0.4', '0'],
    ['-1.5', '-2'],
  ])('rounds %s half up to 0 decimals as %s', (value, expected) => {
    expect(roundHalfUp(value, 0)).toEqual(expected);
  });

  it('accepts numbers', () => {
    expect(roundHalfUp(56.4234567, 4)).toEqual('56.4235');
  });

  it('keeps values it cannot read as a plain decimal', () => {
    expect(roundHalfUp('1e-7')).toEqual('1e-7');
    expect(roundHalfUp('n/a')).toEqual('n/a');
  });

  it('keeps missing values', () => {
    expect(roundHalfUp(null)).toBeNull();
    expect(roundHalfUp(undefined)).toBeUndefined();
  });
});

describe('row rounding', () => {
  it('rounds the numeric regional natural gas values only', () => {
    expect(
      roundRegionalNaturalGasEntry({
        chargingZoneCode: 'EA',
        chargingZoneName: 'Eastern',
        emissionFactor: '56.5210000000000001',
        netCalorificValue: '0.0373929928239764',
        calculationFactor: '0.9476',
      }),
    ).toEqual({
      chargingZoneCode: 'EA',
      chargingZoneName: 'Eastern',
      emissionFactor: '56.521',
      netCalorificValue: '0.037392992823976',
      calculationFactor: '0.9476',
    });
  });

  it('rounds the numeric national inventory values only', () => {
    expect(
      roundNationalInventoryEntry({
        sectorName: '1A1a',
        ukGhgFuel: 'Coal',
        fuel: 'Coal',
        emissionFactor: '93.89307186686025',
        netCalorificValue: '23.626095940791824',
        oxidationFactor: '0.9827957983557349',
        ncvMeasurementUnit: 'GJ_PER_TONNE',
      }),
    ).toEqual({
      sectorName: '1A1a',
      ukGhgFuel: 'Coal',
      fuel: 'Coal',
      emissionFactor: '93.89307186686025',
      netCalorificValue: '23.626095940791824',
      oxidationFactor: '0.982795798355735',
      ncvMeasurementUnit: 'GJ_PER_TONNE',
    });
  });
});
