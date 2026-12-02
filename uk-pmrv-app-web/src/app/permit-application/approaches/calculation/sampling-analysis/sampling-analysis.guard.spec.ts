import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { samplingAnalysisGuard } from './sampling-analysis.guard';

describe('samplingAnalysisGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => samplingAnalysisGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
