import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, convertToParamMap, Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { EMPTY, isObservable, lastValueFrom, Observable, throwError } from 'rxjs';

import { BusinessErrorService } from '@error/business-error/business-error.service';
import { taskNotFoundError } from '@shared/errors/request-task-error';

import { TasksService } from 'pmrv-api';

import { mockClass } from '../../../../testing';
import { canActivateRequestTask } from './request-task.guards';

describe('canActivateRequestTask', () => {
  const tasksService = mockClass(TasksService);
  const businessErrorService = mockClass(BusinessErrorService);

  const runGuard = (taskId: string) =>
    TestBed.runInInjectionContext(() =>
      canActivateRequestTask({ paramMap: convertToParamMap({ taskId }) } as ActivatedRouteSnapshot, null),
    );

  beforeEach(() => {
    jest.clearAllMocks();
    businessErrorService.showErrorForceNavigation.mockReturnValue(EMPTY);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: TasksService, useValue: tasksService },
        { provide: BusinessErrorService, useValue: businessErrorService },
      ],
    });
  });

  it('should redirect to dashboard when task id is invalid', () => {
    const result = runGuard('abc');

    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toEqual('/aviation/dashboard');
  });

  it('should show task not found business error when task no longer exists', async () => {
    tasksService.getTaskItemInfoById.mockReturnValueOnce(
      throwError(() => new HttpErrorResponse({ status: 404, error: { code: 'NOTFOUND1001' } })),
    );
    const navigateSpy = jest.spyOn(TestBed.inject(Router), 'navigate');

    const result = runGuard('1');
    expect(isObservable(result)).toBeTruthy();
    await lastValueFrom(result as Observable<boolean>, { defaultValue: null });

    expect(tasksService.getTaskItemInfoById).toHaveBeenCalledWith(1);
    expect(businessErrorService.showErrorForceNavigation).toHaveBeenCalledWith(taskNotFoundError);
    expect(navigateSpy).not.toHaveBeenCalledWith(['error', '404']);
  });
});
