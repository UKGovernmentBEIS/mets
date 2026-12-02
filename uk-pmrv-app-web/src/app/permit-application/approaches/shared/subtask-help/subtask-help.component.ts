import { NgSwitch, NgSwitchCase } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';

import { LinkDirective } from 'govuk-components';

import { PermitApproachCategoryTierSubtaskNamePipe } from '../pipes/subtask-name.pipe';

@Component({
  selector: 'app-permit-calculation-category-tier-subtask-help',
  imports: [
    LinkDirective,
    NgSwitch,
    NgSwitchCase,
    PageHeadingComponent,
    PermitApproachCategoryTierSubtaskNamePipe,
    PermitTaskComponent,
    RouterLink,
  ],
  templateUrl: './subtask-help.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitApproachCategoryTierSubtaskHelpComponent {
  readonly statusKey = this.route.snapshot.data.statusKey;
  constructor(private readonly route: ActivatedRoute) {}
}
