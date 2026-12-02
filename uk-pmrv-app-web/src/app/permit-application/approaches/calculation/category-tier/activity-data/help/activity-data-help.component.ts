import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PermitTaskComponent } from '@permit-application/shared/permit-task/permit-task.component';
import { PageHeadingComponent } from '@shared/page-heading/page-heading.component';

import { LinkDirective } from 'govuk-components';

@Component({
  selector: 'app-activity-data-help',
  imports: [LinkDirective, PageHeadingComponent, PermitTaskComponent, RouterLink],
  templateUrl: './activity-data-help.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermitCalculationActivityDataHelpComponent {}
