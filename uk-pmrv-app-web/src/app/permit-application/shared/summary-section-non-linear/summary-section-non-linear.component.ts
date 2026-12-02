import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SharedModule } from '@shared/shared.module';
import { TaskItemStatus } from '@shared/task-list/task-list.interface';

@Component({
  selector: 'app-summary-section-non-linear',
  imports: [SharedModule, RouterLink],
  templateUrl: './summary-section-non-linear.component.html',
  styles: `
    .no-margin {
      margin-bottom: 0px !important;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummarySectionNonLinearComponent {
  readonly heading = input<string>();
  readonly status = input<TaskItemStatus>();
  readonly link = input<string>();
  readonly isEditable = input<boolean>();
  readonly showContentInStatuses = input<Array<TaskItemStatus>>(['complete']);
}
