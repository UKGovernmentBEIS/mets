import { Pipe, PipeTransform } from '@angular/core';

import { map, Observable } from 'rxjs';

import { PermitApplicationState, PermitApplicationStore } from '@permit-application/store';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

import { StatusKey } from '../types/permit-task.type';
import { resolvePermitSectionStatus } from '../utils/permit-section-status-resolver';

// TODO permit: after permit redesign must consider what to do with this pipe...
@Pipe({
  name: 'taskStatus',
})
export class TaskStatusPipe implements PipeTransform {
  constructor(private readonly store: PermitApplicationStore<PermitApplicationState>) {}

  transform(key: StatusKey, index?: number): Observable<TaskItemStatus> {
    return this.store.pipe(map((state) => resolvePermitSectionStatus(state, key, index)));
  }
}
