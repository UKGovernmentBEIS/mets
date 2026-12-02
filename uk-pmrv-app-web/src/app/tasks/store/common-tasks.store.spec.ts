import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { EMPTY, lastValueFrom, throwError } from 'rxjs';

import { BusinessErrorService } from '@error/business-error/business-error.service';
import { taskNotFoundError } from '@shared/errors/request-task-error';

import { TasksService } from 'pmrv-api';

import { mockClass } from '../../../testing';
import { CommonTasksStore } from './common-tasks.store';

describe('CommonTasksStore', () => {
  let store: CommonTasksStore;
  const tasksService = mockClass(TasksService);
  const businessErrorService = mockClass(BusinessErrorService);
  const notFoundError = () => new HttpErrorResponse({ status: 404, error: { code: 'NOTFOUND1001' } });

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

    store = TestBed.inject(CommonTasksStore);
  });

  it('should create', () => {
    expect(store).toBeTruthy();
  });

  it('should show task not found business error when requested task no longer exists', () => {
    tasksService.getTaskItemInfoById.mockReturnValueOnce(throwError(notFoundError));
    const navigateSpy = jest.spyOn(TestBed.inject(Router), 'navigate');

    store.requestedTask(1);

    expect(tasksService.getTaskItemInfoById).toHaveBeenCalledWith(1);
    expect(businessErrorService.showErrorForceNavigation).toHaveBeenCalledWith(taskNotFoundError);
    expect(navigateSpy).not.toHaveBeenCalledWith(['error', '404']);
  });

  it('should show task not found business error when reloaded task no longer exists', async () => {
    tasksService.getTaskItemInfoById.mockReturnValueOnce(throwError(notFoundError));

    await lastValueFrom(store.requestTaskObservable(1), { defaultValue: null });

    expect(businessErrorService.showErrorForceNavigation).toHaveBeenCalledWith(taskNotFoundError);
  });
});
